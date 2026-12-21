export const projects = [
  {
    id: "physioflow",
    name: "PhysioFlow",
    repo: "https://github.com/DevMoraesss/FlowPhysio",
    planet: { orbit: 3.4, size: 0.46, start: 0.6, speed: 0.05, colors: ["#0b3f63", "#2f8f8a", "#d9efe6"], bands: 0, moon: true, ring: false },
  },
  {
    id: "crazy-training",
    name: "Crazy Training",
    repo: "https://github.com/DevMoraesss/crazy-training",
    planet: { orbit: 5, size: 0.38, start: 2.7, speed: 0.04, colors: ["#571a10", "#c44a22", "#f3a56a"], bands: 0, moon: false, ring: false },
  },
  {
    id: "financemove",
    name: "FinanceMove",
    repo: "https://github.com/DevMoraesss/financeapp",
    live: "https://financeapp-indol-alpha.vercel.app",
    planet: { orbit: 7, size: 0.78, start: 5.35, speed: 0.028, colors: ["#8a5a2b", "#d8ab6a", "#f6e3bd"], bands: 1, moon: false, ring: true },
  },
  {
    id: "lab-tech",
    name: "Lab Tech",
    repo: "https://github.com/DevMoraesss/lab-tech",
    planet: { orbit: 9.6, size: 0.58, start: 3.75, speed: 0.02, colors: ["#38508f", "#7d9bd6", "#dbe6fa"], bands: 0.45, moon: false, ring: false },
  },
] as const satisfies readonly Project[];

export type Planet = {
  orbit: number;
  size: number;
  start: number;
  speed: number;
  colors: readonly [string, string, string];
  bands: number;
  moon: boolean;
  ring: boolean;
};

type Project = { id: string; name: string; repo: string; live?: string; planet: Planet };

export type ProjectId = (typeof projects)[number]["id"];
