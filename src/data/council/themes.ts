import themesJson from './themes.json';

export type ThemeItem = { m: string; d: string; s: string; t: string; u: string };
export type Theme = {
  slug: string;
  name: string;
  keywords: string[];
  items: ThemeItem[];
  members: { id: string; count: number }[];
  bills: string[];
  candidates: string[];
};

export const themes = themesJson as Theme[];
export const getTheme = (slug: string) => themes.find((t) => t.slug === slug);
export const themeName = (slug: string) => themes.find((t) => t.slug === slug)?.name ?? slug;
