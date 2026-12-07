import type { Palette } from "./types";

export const palettes = [
  {
    id: "classic",
    name: "Giappone classico",
    jp: "日本",
    colors: ["#bd293a", "#191619", "#f5dfe5"],
  },
  {
    id: "kyoto",
    name: "Porpora di Kyoto",
    jp: "京紫",
    colors: ["#745399", "#30233f", "#eadff4"],
  },
  {
    id: "kabuki",
    name: "Kabuki",
    jp: "歌舞伎",
    colors: ["#c5283d", "#151515", "#87a878"],
  },
  {
    id: "indigo",
    name: "Japan Blue",
    jp: "藍色",
    colors: ["#315b78", "#1f3444", "#b9d1df"],
  },
  {
    id: "kasane",
    name: "Kasane",
    jp: "重ね",
    colors: ["#d77d98", "#78936a", "#f7e4ea"],
  },
  {
    id: "hanafuda",
    name: "Hanafuda",
    jp: "花札",
    colors: ["#bb3942", "#567b52", "#dfb254"],
  },
  {
    id: "shibui",
    name: "Shibui",
    jp: "渋い",
    colors: ["#9a584d", "#718174", "#688293"],
  },
  {
    id: "sumi",
    name: "Sumi e carta",
    jp: "墨絵",
    colors: ["#44403e", "#8b7162", "#d8c8ae"],
  },
] as const satisfies readonly Palette[];

export type PaletteId = (typeof palettes)[number]["id"];

export function isPaletteId(value: string): value is PaletteId {
  return palettes.some((palette) => palette.id === value);
}
