import type { ProjectId } from "./universe";

type Skill = { name: string; usedIn: readonly ProjectId[] };

/** Cada skill aponta para os projetos em que foi usada. Lista vazia: usada só no trabalho ou em estudo. */
export const skills = {
  back: [
    { name: "C# (ASP.NET Core)", usedIn: ["physioflow", "financemove"] },
    { name: "EF Core", usedIn: ["physioflow", "financemove"] },
    { name: "Node.js", usedIn: ["zapzap"] },
    { name: "NestJS", usedIn: [] },
    { name: "Fastify", usedIn: ["zapzap"] },
  ],
  front: [
    { name: "TypeScript", usedIn: ["physioflow", "lab-tech", "flixfilme"] },
    { name: "Angular", usedIn: ["lab-tech", "zapzap"] },
    { name: "React", usedIn: ["financemove"] },
    { name: "Next.js", usedIn: ["physioflow", "flixfilme"] },
    { name: "Expo", usedIn: [] },
    { name: "Tailwind", usedIn: ["physioflow", "flixfilme"] },
  ],
  data: [
    { name: "PostgreSQL", usedIn: ["physioflow", "financemove", "zapzap"] },
    { name: "Prisma", usedIn: ["zapzap"] },
    { name: "Drizzle", usedIn: [] },
    { name: "MongoDB", usedIn: [] },
  ],
  delivery: [
    { name: "Docker", usedIn: ["zapzap"] },
    { name: "GitHub Actions", usedIn: ["physioflow", "financemove", "lab-tech"] },
    { name: "Vercel", usedIn: ["physioflow", "financemove", "flixfilme"] },
    { name: "Railway", usedIn: ["financemove"] },
  ],
  practices: [
    { name: "Clean Architecture", usedIn: ["physioflow"] },
    { name: "Vitest", usedIn: ["lab-tech"] },
    { name: "Playwright", usedIn: [] },
    { name: "Claude API", usedIn: [] },
  ],
} as const satisfies Record<string, readonly Skill[]>;

export const skillGroups = ["back", "front", "data", "delivery", "practices"] as const satisfies readonly (keyof typeof skills)[];
