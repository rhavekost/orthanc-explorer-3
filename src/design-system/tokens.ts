// Design system tokens — spacing, radius, z-index, motion, and per-modality badge palettes.
export const tokens = {
  space: { xs: '0.25rem', sm: '0.5rem', md: '1rem', lg: '1.5rem', xl: '2rem' },
  radius: { sm: '0.375rem', md: '0.5rem', lg: '0.75rem', pill: '9999px' },
  z: { base: 0, sticky: 10, overlay: 40, modal: 50, toast: 60 },
  motion: { fast: '120ms', base: '200ms', slow: '320ms' },
  modality: {
    CT: { fg: 'hsl(212, 92%, 30%)', bg: 'hsl(212, 92%, 94%)' },
    MR: { fg: 'hsl(280, 68%, 32%)', bg: 'hsl(280, 68%, 95%)' },
    CR: { fg: 'hsl(160, 70%, 24%)', bg: 'hsl(160, 70%, 94%)' },
    DX: { fg: 'hsl(160, 70%, 24%)', bg: 'hsl(160, 70%, 94%)' },
    US: { fg: 'hsl(28, 90%, 30%)', bg: 'hsl(28, 90%, 94%)' },
    PT: { fg: 'hsl(340, 82%, 32%)', bg: 'hsl(340, 82%, 95%)' },
    NM: { fg: 'hsl(340, 82%, 32%)', bg: 'hsl(340, 82%, 95%)' },
    XA: { fg: 'hsl(348, 83%, 32%)', bg: 'hsl(348, 83%, 95%)' },
    MG: { fg: 'hsl(302, 60%, 30%)', bg: 'hsl(302, 60%, 95%)' },
    OT: { fg: 'hsl(220, 9%, 28%)', bg: 'hsl(220, 9%, 94%)' },
  },
} as const;

export type Modality = keyof typeof tokens.modality;
export type ModalityPalette = { fg: string; bg: string };

function isModality(k: string): k is Modality {
  return k in tokens.modality;
}

export const getModalityPalette = (m: string): ModalityPalette => {
  const key = (m ?? '').toUpperCase();
  return isModality(key) ? tokens.modality[key] : tokens.modality.OT;
};
