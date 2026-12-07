import { useEffect, useState } from "react";
import { readStorage, writeStorage } from "./storage";
import type { ThemeName } from "../../themes/types";

export function useTheme() {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const saved = readStorage("kotoba-theme", "light");
    return saved === "dark" || saved === "dim" ? saved : "light";
  });
  const [palette, setPalette] = useState(() =>
    readStorage("kotoba-palette", "classic"),
  );

  useEffect(() => {
    const canvas = { light: "#ffffff", dark: "#171619", dim: "#000000" }[theme];
    document.documentElement.style.backgroundColor = canvas;
    document.body.style.backgroundColor = canvas;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", canvas);
  }, [theme]);

  return {
    theme,
    setTheme(value: ThemeName) {
      setTheme(value);
      writeStorage("kotoba-theme", value);
    },
    palette,
    setPalette(value: string) {
      setPalette(value);
      writeStorage("kotoba-palette", value);
    },
  };
}
