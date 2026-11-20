export type PastelThemeId =
  | 'blue'
  | 'baby-pink'
  | 'pastel-yellow'
  | 'pastel-green'
  | 'pastel-red';

export interface ThemeConfig {
  id: PastelThemeId;
  name: string;
  previewColor: string; // The primary swatch preview color
  softPreviewColor: string;
  description: string;
}

export const PASTEL_THEMES: ThemeConfig[] = [
  {
    id: 'blue',
    name: 'Default Blue',
    previewColor: '#0070f3',
    softPreviewColor: '#ebf5ff',
    description: 'Clean, futuristic icy-blue aesthetic',
  },
  {
    id: 'baby-pink',
    name: 'Baby Pink',
    previewColor: '#f472b6',
    softPreviewColor: '#fdf2f8',
    description: 'Soft, gentle pastel pink harmony',
  },
  {
    id: 'pastel-yellow',
    name: 'Pastel Yellow',
    previewColor: '#eab308',
    softPreviewColor: '#fefce8',
    description: 'Warm, luminous pastel amber & butter',
  },
  {
    id: 'pastel-green',
    name: 'Pastel Green',
    previewColor: '#10b981',
    softPreviewColor: '#f0fdf4',
    description: 'Fresh, serene botanical sage & mint',
  },
  {
    id: 'pastel-red',
    name: 'Pastel Red',
    previewColor: '#f87171',
    softPreviewColor: '#fef2f2',
    description: 'Delicate, warm pastel coral & rose',
  },
];
