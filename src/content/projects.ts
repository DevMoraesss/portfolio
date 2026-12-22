export type Vec3 = readonly [number, number, number];

export type Planet = {
  orbit: number;
  size: number;
  start: number;
  speed: number;
  colors: readonly [string, string, string];
  bands: number;
  moon?: boolean;
  ring?: boolean;
};

type Project = {
  id: string;
  name: string;
  repo?: string;
  live?: string;
  stack: readonly string[];
  planet: Planet;
};

type Galaxy = {
  id: string;
  color: string;
  position: Vec3;
  tilt: Vec3;
  arms: number;
  projects: readonly Project[];
};

export const galaxies = [
  {
    id: "health",
    color: "#4fb8a8",
    position: [16, 0, 14],
    tilt: [0.12, 0, -0.1],
    arms: 2,
    projects: [
      {
        id: "physioflow",
        name: "PhysioFlow",
        repo: "https://github.com/DevMoraesss/FlowPhysio",
        stack: ["ASP.NET Core 9", "PostgreSQL", "Next.js 15", "TypeScript", "Tailwind"],
        planet: { orbit: 3.6, size: 0.52, start: 0.7, speed: 0.05, colors: ["#0b3f63", "#2f8f8a", "#d9efe6"], bands: 0, moon: true },
      },
      {
        id: "crazy-training",
        name: "Crazy Training",
        repo: "https://github.com/DevMoraesss/crazy-training",
        stack: ["Expo", "NestJS", "Drizzle", "PostgreSQL", "SQLite", "Claude API"],
        planet: { orbit: 5.6, size: 0.44, start: 2.9, speed: 0.036, colors: ["#571a10", "#c44a22", "#f3a56a"], bands: 0 },
      },
      {
        id: "psicoflow",
        name: "PsicoFlow",
        stack: ["ASP.NET Core 8", "PostgreSQL", "Next.js 16", "Docker"],
        planet: { orbit: 7.8, size: 0.58, start: 5, speed: 0.024, colors: ["#4b2a5e", "#a76fb0", "#f0d3e6"], bands: 0.35 },
      },
    ],
  },
  {
    id: "daily",
    color: "#e0a75a",
    position: [50, 13, -38],
    tilt: [0.42, 0, 0.3],
    arms: 3,
    projects: [
      {
        id: "financemove",
        name: "FinanceMove",
        repo: "https://github.com/DevMoraesss/financeapp",
        live: "https://financeapp-indol-alpha.vercel.app",
        stack: [".NET 10", "EF Core", "PostgreSQL 17", "React", "Vite"],
        planet: { orbit: 4.4, size: 0.72, start: 0.5, speed: 0.034, colors: ["#8a5a2b", "#d8ab6a", "#f6e3bd"], bands: 1, ring: true },
      },
      {
        id: "zapzap",
        name: "ZapZap",
        repo: "https://github.com/DevMoraesss/zapzap",
        stack: ["Angular 17", "Fastify", "Prisma", "PostgreSQL", "Evolution API"],
        planet: { orbit: 7.2, size: 0.46, start: 3.4, speed: 0.026, colors: ["#123d25", "#4c9a57", "#d5edc4"], bands: 0.15, moon: true },
      },
    ],
  },
  {
    id: "content",
    color: "#7d9bd6",
    position: [-20, 16, -58],
    tilt: [0.5, 0, -0.34],
    arms: 2,
    projects: [
      {
        id: "lab-tech",
        name: "Lab Tech",
        repo: "https://github.com/DevMoraesss/lab-tech",
        stack: ["Angular 22", "TypeScript", "JSON", "Vitest", "GitHub Actions"],
        planet: { orbit: 4, size: 0.6, start: 0.9, speed: 0.04, colors: ["#38508f", "#7d9bd6", "#dbe6fa"], bands: 0.45 },
      },
      {
        id: "flixfilme",
        name: "FlixFilme",
        repo: "https://github.com/DevMoraesss/flixFlime",
        live: "https://flix-flime.vercel.app",
        stack: ["Next.js 16", "TypeScript", "Tailwind", "TMDB API"],
        planet: { orbit: 6.6, size: 0.46, start: 4, speed: 0.028, colors: ["#5c0f22", "#b83a4b", "#f2b8a8"], bands: 0.6 },
      },
    ],
  },
] as const satisfies readonly Galaxy[];

export type GalaxyData = (typeof galaxies)[number];
export type GalaxyId = GalaxyData["id"];
export type ProjectData = GalaxyData["projects"][number];
export type ProjectId = ProjectData["id"];

export const tour: readonly { project: ProjectData; galaxy: GalaxyData }[] = galaxies.flatMap((galaxy) =>
  galaxy.projects.map((project) => ({ project, galaxy })),
);

/** Onde o visitante está: no universo (tudo nulo), numa galáxia ou num projeto dela. */
export type Place = { galaxy: GalaxyData | null; project: ProjectData | null };

export function findPlace(id: string): Place {
  const stop = tour.find(({ project }) => project.id === id);
  if (stop) return stop;
  return { galaxy: galaxies.find((galaxy) => galaxy.id === id) ?? null, project: null };
}
