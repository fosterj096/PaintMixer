// Paint tubes and Kubelka–Munk mixing.
// Each tube: reflectance R over 16 bands (400..700 nm), and s, its relative
// strength in a mix (how hard it pulls the colour toward itself).
(function (G) {
  const PM = (G.PM = G.PM || {});

  const TUBES = [
    { id: 'white', name: 'Titanium White', short: 'White', s: 2.5,
      R: [0.84, 0.87, 0.88, 0.89, 0.89, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9] },
    { id: 'black', name: 'Ivory Black', short: 'Black', s: 1.1,
      R: [0.035, 0.035, 0.034, 0.034, 0.034, 0.034, 0.034, 0.034, 0.035, 0.035, 0.035, 0.036, 0.036, 0.037, 0.038, 0.04] },
    { id: 'lemon', name: 'Lemon Yellow', short: 'Lemon', s: 0.95,
      R: [0.05, 0.05, 0.05, 0.06, 0.12, 0.35, 0.7, 0.82, 0.85, 0.86, 0.86, 0.87, 0.87, 0.87, 0.87, 0.87] },
    { id: 'cadYellow', name: 'Cadmium Yellow', short: 'Cad Yellow', s: 0.85,
      R: [0.05, 0.05, 0.05, 0.05, 0.06, 0.12, 0.35, 0.62, 0.78, 0.84, 0.86, 0.86, 0.86, 0.86, 0.86, 0.86] },
    { id: 'ochre', name: 'Yellow Ochre', short: 'Ochre', s: 0.8,
      R: [0.06, 0.06, 0.07, 0.08, 0.1, 0.14, 0.22, 0.32, 0.42, 0.5, 0.55, 0.58, 0.6, 0.61, 0.62, 0.63] },
    { id: 'cadRed', name: 'Cadmium Red', short: 'Cad Red', s: 1,
      R: [0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.06, 0.12, 0.45, 0.7, 0.78, 0.8, 0.81, 0.82] },
    { id: 'alizarin', name: 'Alizarin Crimson', short: 'Crimson', s: 1.1,
      R: [0.18, 0.14, 0.1, 0.07, 0.05, 0.04, 0.035, 0.035, 0.04, 0.06, 0.18, 0.4, 0.58, 0.66, 0.7, 0.72] },
    { id: 'burntSienna', name: 'Burnt Sienna', short: 'B. Sienna', s: 0.9,
      R: [0.05, 0.05, 0.05, 0.05, 0.05, 0.055, 0.06, 0.07, 0.08, 0.1, 0.15, 0.25, 0.33, 0.38, 0.41, 0.43] },
    { id: 'burntUmber', name: 'Burnt Umber', short: 'B. Umber', s: 0.9,
      R: [0.04, 0.04, 0.04, 0.045, 0.05, 0.055, 0.06, 0.07, 0.08, 0.1, 0.13, 0.16, 0.18, 0.2, 0.21, 0.22] },
    { id: 'rawUmber', name: 'Raw Umber', short: 'R. Umber', s: 0.9,
      R: [0.05, 0.05, 0.055, 0.06, 0.065, 0.075, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18] },
    { id: 'ultramarine', name: 'Ultramarine', short: 'Ultramarine', s: 0.9,
      R: [0.3, 0.42, 0.45, 0.42, 0.33, 0.22, 0.13, 0.07, 0.04, 0.035, 0.035, 0.04, 0.05, 0.07, 0.1, 0.14] },
    { id: 'phthalo', name: 'Phthalo Blue', short: 'Phthalo', s: 1.6,
      R: [0.1, 0.18, 0.3, 0.38, 0.4, 0.32, 0.18, 0.08, 0.04, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03] },
    { id: 'cerulean', name: 'Cerulean Blue', short: 'Cerulean', s: 0.7,
      R: [0.25, 0.35, 0.45, 0.52, 0.55, 0.52, 0.42, 0.3, 0.2, 0.13, 0.1, 0.09, 0.09, 0.09, 0.09, 0.09] },
    { id: 'viridian', name: 'Viridian', short: 'Viridian', s: 0.9,
      R: [0.06, 0.08, 0.12, 0.18, 0.28, 0.38, 0.4, 0.32, 0.2, 0.1, 0.06, 0.05, 0.05, 0.06, 0.08, 0.1] },
    { id: 'sapGreen', name: 'Sap Green', short: 'Sap Green', s: 0.9,
      R: [0.04, 0.04, 0.045, 0.05, 0.07, 0.12, 0.22, 0.28, 0.26, 0.2, 0.12, 0.08, 0.07, 0.08, 0.12, 0.18] },
    { id: 'dioxazine', name: 'Dioxazine Purple', short: 'Purple', s: 1.3,
      R: [0.25, 0.3, 0.28, 0.18, 0.08, 0.04, 0.03, 0.03, 0.03, 0.035, 0.05, 0.1, 0.2, 0.3, 0.38, 0.42] },
  ];

  const ks = (r) => { r = Math.max(0.005, Math.min(0.995, r)); return ((1 - r) ** 2) / (2 * r); };
  const TUBE = {};
  for (const t of TUBES) { t.ks = t.R.map(ks); TUBE[t.id] = t; }

  // Mix a recipe {tubeId: parts, ...} into a reflectance spectrum.
  // Two-constant K–M with K = ks·s and S = s per tube, so mixing is
  // weighted by parts × strength. Scaling every part leaves it unchanged.
  function mix(recipe) {
    const ids = Object.keys(recipe).filter((id) => recipe[id] > 0);
    if (!ids.length) return null;
    const out = new Array(16);
    for (let i = 0; i < 16; i++) {
      let K = 0, S = 0;
      for (const id of ids) { const t = TUBE[id], w = recipe[id] * t.s; K += w * t.ks[i]; S += w; }
      const q = K / S;
      out[i] = 1 + q - Math.sqrt(q * q + 2 * q);
    }
    return out;
  }

  // Cache colours of a recipe under every light.
  function colorOf(recipe) {
    const R = mix(recipe);
    if (!R) return null;
    const c = { R };
    for (const k of Object.keys(PM.LIGHTS)) c[k] = { lab: PM.spectrumToLab(R, k), hex: PM.hex(PM.spectrumToRGB(R, k)) };
    return c;
  }

  Object.assign(PM, { TUBES, TUBE, mix, colorOf });
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof globalThis !== 'undefined' ? globalThis : window);
