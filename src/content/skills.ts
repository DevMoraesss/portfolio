import type { ProjectId } from "./universe";

type Skill = { name: string; usedIn: readonly ProjectId[] };

/** Cada skill aponta para os projetos em que foi usada. Lista vazia: usada só no trabalho ou em estudo. */
export const skills = {
  back: [
    { name: "C# (ASP.NET Core)", usedIn: ["physioflow", "financemove", "psicoflow"] },
    { name: "EF Core", usedIn: ["physioflow", "financemove", "psicoflow"] },
    { name: "Node.js", usedIn: ["crazy-training", "zapzap"] },
    { name: "NestJS", usedIn: ["crazy-training"] },
    { name: "Fastify", usedIn: ["zapzap"] },
  ],
  front: [
    { name: "TypeScript", usedIn: ["physioflow", "crazy-training", "lab-tech", "flixfilme"] },
    { name: "Angular", usedIn: ["lab-tech", "zapzap"] },
    { name: "React", usedIn: ["financemove", "crazy-training"] },
    { name: "Next.js", usedIn: ["physioflow", "psicoflow", "flixfilme"] },
    { name: "Expo", usedIn: ["crazy-training"] },
    { name: "Tailwind", usedIn: ["physioflow", "psicoflow", "flixfilme"] },
  ],
  data: [
    { name: "PostgreSQL", usedIn: ["physioflow", "financemove", "crazy-training", "zapzap", "psicoflow"] },
    { name: "Prisma", usedIn: ["zapzap"] },
    { name: "Drizzle", usedIn: ["crazy-training"] },
    { name: "MongoDB", usedIn: [] },
  ],
  delivery: [
    { name: "Docker", usedIn: ["psicoflow", "zapzap", "crazy-training"] },
    { name: "GitHub Actions", usedIn: ["physioflow", "financemove", "lab-tech"] },
    { name: "Vercel", usedIn: ["physioflow", "financemove", "flixfilme"] },
    { name: "Railway", usedIn: ["financemove"] },
  ],
  practices: [
    { name: "Clean Architecture", usedIn: ["physioflow", "psicoflow"] },
    { name: "Vitest", usedIn: ["lab-tech"] },
    { name: "Playwright", usedIn: [] },
    { name: "Claude API", usedIn: ["crazy-training"] },
  ],
} as const satisfies Record<string, readonly Skill[]>;

export const skillGroups = ["back", "front", "data", "delivery", "practices"] as const satisfies readonly (keyof typeof skills)[];
