export const palettes = {
  dark: { orbit: "#f2ede4", orbitOpacity: 0.2, star: "#fff4e2", starOpacity: 0.8, core: "#ffe9c4", galaxyOpacity: 0.95, glow: 0.7 },
  light: { orbit: "#14181c", orbitOpacity: 0.36, star: "#14181c", starOpacity: 0.35, core: "#b3530f", galaxyOpacity: 1, glow: 0.4 },
};

export type Palette = (typeof palettes)["dark"];

export function setCursor(value: string) {
  document.body.style.cursor = value;
}
