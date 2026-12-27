// Color science for PaintMix: spectra -> XYZ -> Lab / sRGB, plus CIEDE2000.
// 16 bands, 400..700 nm in 20 nm steps.
(function (G) {
  const PM = (G.PM = G.PM || {});
  const WL = Array.from({ length: 16 }, (_, i) => 400 + i * 20);

  // CIE 1931 2-degree colour matching functions at the bands above.
  const CMF_X = [0.01431, 0.13438, 0.34828, 0.2908, 0.09564, 0.0049, 0.06327, 0.2904, 0.5945, 0.9163, 1.0622, 0.85445, 0.4479, 0.1649, 0.04677, 0.01136];
  const CMF_Y = [0.000396, 0.004, 0.023, 0.06, 0.13902, 0.323, 0.71, 0.954, 0.995, 0.87, 0.631, 0.381, 0.175, 0.061, 0.017, 0.004102];
  const CMF_Z = [0.06785, 0.6456, 1.74706, 1.6692, 0.81295, 0.272, 0.07825, 0.0203, 0.0039, 0.00165, 0.0008, 0.00019, 0.00002, 0, 0, 0];

  // Planck's law, relative spectral power at wavelength nm for temperature T.
  const planck = (nm, T) => {
    const l = nm * 1e-9;
    return 1 / (l ** 5 * (Math.exp(1.4388e-2 / (l * T)) - 1));
  };
  const norm560 = (arr) => { const k = 100 / arr[8]; return arr.map((v) => v * k); };
  const gauss = (nm, mu, sd) => Math.exp(-(((nm - mu) / sd) ** 2) / 2);

  // Light sources. "adapt" is how much the eye adjusts to the light when we
  // display it (1 = fully, so white looks white); "bright" dims the display.
  const LIGHTS = {
    day: {
      name: 'Daylight', icon: '☀',
      spd: [82.75, 93.43, 104.86, 117.81, 115.92, 109.35, 104.79, 104.41, 100, 95.79, 90.01, 87.7, 83.7, 80.21, 78.28, 71.61],
      adapt: 1, bright: 1,
    },
    candle: {
      name: 'Candlelight', icon: '🕯',
      spd: norm560(WL.map((w) => planck(w, 1850))),
      adapt: 0.62, bright: 0.92,
    },
    moon: {
      // A cold, spiky light: a dim base with narrow peaks, which is what makes
      // look-alike mixes come apart.
      name: 'Moonlight', icon: '☾',
      spd: WL.map((w) => 12 + 95 * gauss(w, 450, 14) + 70 * gauss(w, 545, 12) + 38 * gauss(w, 612, 12)),
      adapt: 0.7, bright: 0.68,
    },
  };

  // Precompute the white point (perfect reflector) for each light, Y = 1.
  for (const L of Object.values(LIGHTS)) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < 16; i++) { x += L.spd[i] * CMF_X[i]; y += L.spd[i] * CMF_Y[i]; z += L.spd[i] * CMF_Z[i]; }
    L.k = 1 / y;
    L.white = [x / y, 1, z / y];
  }

  function spectrumToXYZ(R, light) {
    const L = LIGHTS[light];
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < 16; i++) {
      const e = R[i] * L.spd[i];
      x += e * CMF_X[i]; y += e * CMF_Y[i]; z += e * CMF_Z[i];
    }
    return [x * L.k, y * L.k, z * L.k];
  }

  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  function xyzToLab(xyz, white) {
    const fx = f(xyz[0] / white[0]), fy = f(xyz[1] / white[1]), fz = f(xyz[2] / white[2]);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  // Lab of a reflectance spectrum under a light, relative to that light's white
  // (the eye fully adapted). This is what scoring uses.
  const spectrumToLab = (R, light) => xyzToLab(spectrumToXYZ(R, light), LIGHTS[light].white);

  // Bradford chromatic adaptation, partial by degree D, to the D65 white.
  const BR = [[0.8951, 0.2664, -0.1614], [-0.7502, 1.7135, 0.0367], [0.0389, -0.0685, 1.0296]];
  const BRI = [[0.9869929, -0.1470543, 0.1599627], [0.4323053, 0.5183603, 0.0492912], [-0.0085287, 0.0400428, 0.9684867]];
  const mul = (m, v) => [0, 1, 2].map((r) => m[r][0] * v[0] + m[r][1] * v[1] + m[r][2] * v[2]);
  const D65 = [0.95047, 1, 1.08883];

  const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function xyzToRGB(xyz) {
    const [X, Y, Z] = xyz;
    const lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
    return lin.map((c) => Math.round(255 * Math.min(1, Math.max(0, gam(c)))));
  }

  // Display colour of a spectrum under a light, as [r,g,b] 0..255.
  function spectrumToRGB(R, light) {
    const L = LIGHTS[light];
    let xyz = spectrumToXYZ(R, light);
    // Our day SPD white is close to, but not exactly, D65 — adapt it all.
    const ws = mul(BR, L.white), wd = mul(BR, D65), D = L.adapt;
    const lms = mul(BR, xyz).map((v, i) => v * (D * (wd[i] / ws[i]) + 1 - D));
    xyz = mul(BRI, lms).map((v) => v * L.bright);
    return xyzToRGB(xyz);
  }

  const hex = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');

  // CIEDE2000 colour difference.
  function deltaE(l1, l2) {
    const [L1, a1, b1] = l1, [L2, a2, b2] = l2;
    const rad = Math.PI / 180;
    const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2);
    const Cb = (C1 + C2) / 2, Cb7 = Cb ** 7;
    const Gf = 0.5 * (1 - Math.sqrt(Cb7 / (Cb7 + 25 ** 7)));
    const a1p = a1 * (1 + Gf), a2p = a2 * (1 + Gf);
    const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
    const hp = (a, b) => { if (a === 0 && b === 0) return 0; const h = Math.atan2(b, a) / rad; return h < 0 ? h + 360 : h; };
    const h1p = hp(a1p, b1), h2p = hp(a2p, b2);
    const dLp = L2 - L1, dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
    const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
    const Lbp = (L1 + L2) / 2, Cbp = (C1p + C2p) / 2;
    let hbp = h1p + h2p;
    if (C1p * C2p !== 0) {
      if (Math.abs(h1p - h2p) <= 180) hbp /= 2;
      else hbp = h1p + h2p < 360 ? (hbp + 360) / 2 : (hbp - 360) / 2;
    }
    const T = 1 - 0.17 * Math.cos((hbp - 30) * rad) + 0.24 * Math.cos(2 * hbp * rad) + 0.32 * Math.cos((3 * hbp + 6) * rad) - 0.2 * Math.cos((4 * hbp - 63) * rad);
    const dTh = 30 * Math.exp(-(((hbp - 275) / 25) ** 2));
    const Cbp7 = Cbp ** 7;
    const Rc = 2 * Math.sqrt(Cbp7 / (Cbp7 + 25 ** 7));
    const Sl = 1 + (0.015 * (Lbp - 50) ** 2) / Math.sqrt(20 + (Lbp - 50) ** 2);
    const Sc = 1 + 0.045 * Cbp, Sh = 1 + 0.015 * Cbp * T;
    const Rt = -Math.sin(2 * dTh * rad) * Rc;
    return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
  }

  Object.assign(PM, { WL, LIGHTS, spectrumToXYZ, spectrumToLab, spectrumToRGB, hex, deltaE });
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof globalThis !== 'undefined' ? globalThis : window);
