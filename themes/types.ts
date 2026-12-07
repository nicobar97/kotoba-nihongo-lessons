export type ThemeName = "light" | "dark" | "dim";

export interface Palette {
  id: string;
  name: string;
  jp: string;
  colors: [string, string, string];
}
