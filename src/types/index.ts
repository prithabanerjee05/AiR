export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ModulePreview {
  id: string;
  title: string;
  description: string;
  tag: string;
  icon: string;
}
