export type Vec3 = readonly [number, number, number];

/** Aparência de um planeta. `bands` vai de 0 (terra e mar) a 1 (listras de gigante gasoso). */
export type Look = {
  size: number;
  colors: readonly [string, string, string];
  bands: number;
  moon?: boolean;
  ring?: boolean;
};

export type Orbit = { radius: number; start: number; speed: number };

type Base = { color: string; position: Vec3; tilt: Vec3; arms: number; scale: number };

type JuanGalaxy = Base & {
  kind: "juan";
  id: string;
  stops: readonly { id: string; look: Look; orbit: Orbit }[];
};

type ProjectGalaxy = Base & {
  kind: "project";
  id: string;
  name: string;
  repo?: string;
  live?: string;
  stack: readonly string[];
  look: Look;
};

/** As estrelas de cada projeto, na ordem em que a história é contada. */
export const projectStops = ["problem", "solution", "features", "flow", "challenge", "stack"] as const;
export type ProjectStop = (typeof projectStops)[number];

export const juan = {
  kind: "juan",
  id: "juan",
  color: "#ffb060",
  position: [12, 0, 9],
  tilt: [0.1, 0, -0.08],
  arms: 2,
  scale: 1,
  stops: [
    { id: "about", look: { size: 0.56, colors: ["#0c3a5c", "#3d8f86", "#e6f0dc"], bands: 0, moon: true }, orbit: { radius: 3.3, start: 0.75, speed: 0.045 } },
    { id: "experience", look: { size: 0.5, colors: ["#5a1d10", "#c9562a", "#f5b27c"], bands: 0.1 }, orbit: { radius: 4.9, start: 2.9, speed: 0.036 } },
    { id: "skills", look: { size: 0.72, colors: ["#8a5a2b", "#d8ab6a", "#f6e3bd"], bands: 1, ring: true }, orbit: { radius: 6.6, start: 5.4, speed: 0.027 } },
    { id: "education", look: { size: 0.52, colors: ["#38508f", "#7d9bd6", "#dbe6fa"], bands: 0.45 }, orbit: { radius: 8.3, start: 3.85, speed: 0.021 } },
    { id: "contact", look: { size: 0.44, colors: ["#4b2a5e", "#a76fb0", "#f0d3e6"], bands: 0.3, moon: true }, orbit: { radius: 9.8, start: 4.65, speed: 0.017 } },
  ],
} as const satisfies JuanGalaxy;

export const projects = [
  {
    kind: "project",
    id: "physioflow",
    name: "PhysioFlow",
    repo: "https://github.com/DevMoraesss/FlowPhysio",
    stack: ["ASP.NET Core 9", "PostgreSQL", "Next.js 15", "TypeScript", "Tailwind"],
    color: "#4fc4b4",
    position: [42, 3, -6],
    tilt: [0.2, 0, -0.2],
    arms: 2,
    scale: 0.56,
    look: { size: 1.5, colors: ["#0b3f63", "#2f8f8a", "#d9efe6"], bands: 0, moon: true },
  },
  {
    kind: "project",
    id: "crazy-training",
    name: "Crazy Training",
    repo: "https://github.com/DevMoraesss/crazy-training",
    stack: ["Expo", "NestJS", "Drizzle", "PostgreSQL", "SQLite", "Claude API"],
    color: "#f07a4a",
    position: [57, 7, -38],
    tilt: [0.4, 0, 0.3],
    arms: 3,
    scale: 0.54,
    look: { size: 1.3, colors: ["#571a10", "#c44a22", "#f3a56a"], bands: 0 },
  },
  {
    kind: "project",
    id: "financemove",
    name: "FinanceMove",
    repo: "https://github.com/DevMoraesss/financeapp",
    live: "https://financeapp-indol-alpha.vercel.app",
    stack: [".NET 10", "EF Core", "PostgreSQL 17", "React", "Vite"],
    color: "#e8bb6c",
    position: [31, 6, -36],
    tilt: [0.3, 0, -0.35],
    arms: 2,
    scale: 0.54,
    look: { size: 1.35, colors: ["#8a5a2b", "#d8ab6a", "#f6e3bd"], bands: 1, ring: true },
  },
  {
    kind: "project",
    id: "lab-tech",
    name: "Lab Tech",
    repo: "https://github.com/DevMoraesss/lab-tech",
    stack: ["Angular 22", "TypeScript", "JSON", "Vitest", "GitHub Actions"],
    color: "#86a8ee",
    position: [4, 7, -38],
    tilt: [0.45, 0, 0.2],
    arms: 2,
    scale: 0.54,
    look: { size: 1.4, colors: ["#38508f", "#7d9bd6", "#dbe6fa"], bands: 0.45 },
  },
  {
    kind: "project",
    id: "psicoflow",
    name: "PsicoFlow",
    stack: ["ASP.NET Core 8", "PostgreSQL", "Next.js 16", "Docker"],
    color: "#c48ad0",
    position: [-14, 14, -74],
    tilt: [0.5, 0, -0.3],
    arms: 3,
    scale: 0.54,
    look: { size: 1.4, colors: ["#4b2a5e", "#a76fb0", "#f0d3e6"], bands: 0.35 },
  },
  {
    kind: "project",
    id: "zapzap",
    name: "ZapZap",
    repo: "https://github.com/DevMoraesss/zapzap",
    stack: ["Angular 17", "Fastify", "Prisma", "PostgreSQL", "Evolution API"],
    color: "#6cc97a",
    position: [22, 15, -76],
    tilt: [0.4, 0, 0.35],
    arms: 2,
    scale: 0.54,
    look: { size: 1.3, colors: ["#123d25", "#4c9a57", "#d5edc4"], bands: 0.15, moon: true },
  },
  {
    kind: "project",
    id: "flixfilme",
    name: "FlixFilme",
    repo: "https://github.com/DevMoraesss/flixFlime",
    live: "https://flix-flime.vercel.app",
    stack: ["Next.js 16", "TypeScript", "Tailwind", "TMDB API"],
    color: "#e5677a",
    position: [58, 17, -78],
    tilt: [0.55, 0, -0.2],
    arms: 2,
    scale: 0.54,
    look: { size: 1.35, colors: ["#5c0f22", "#b83a4b", "#f2b8a8"], bands: 0.6 },
  },
] as const satisfies readonly ProjectGalaxy[];

export const galaxies = [juan, ...projects] as const;

export type Juan = typeof juan;
export type JuanStop = Juan["stops"][number]["id"];
export type Project = (typeof projects)[number];
export type ProjectId = Project["id"];
export type Galaxy = Juan | Project;
export type StopId = JuanStop | ProjectStop;

/** Onde a pessoa está: no universo (tudo nulo), numa galáxia ou num ponto dela. */
export type Place =
  | { galaxy: null; stop: null }
  | { galaxy: Juan; stop: JuanStop | null }
  | { galaxy: Project; stop: ProjectStop | null };

export const pathOf = (place: Place) =>
  place.galaxy ? (place.stop ? `${place.galaxy.id}/${place.stop}` : place.galaxy.id) : "universe";

const nowhere: Place = { galaxy: null, stop: null };

/** Todas as paradas, em ordem: é o caminho das setas e do anterior/próximo. */
export const tour: readonly Place[] = [
  { galaxy: juan, stop: null },
  ...juan.stops.map(({ id }): Place => ({ galaxy: juan, stop: id })),
  ...projects.flatMap((project): Place[] => [
    { galaxy: project, stop: null },
    ...projectStops.map((stop): Place => ({ galaxy: project, stop })),
  ]),
];

const places = new Map(tour.map((place) => [pathOf(place), place]));

export const findPlace = (path: string): Place => places.get(path) ?? nowhere;
