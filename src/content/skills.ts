import type { ProjectId } from "./universe";

type Skill = { name: string; usedIn: readonly ProjectId[] };

/**
 * Agrupadas pelo quanto o Juan usa cada uma, da principal para a que ele só conhece o básico.
 * Cada skill aponta para os projetos em que foi usada. Lista vazia: usada só no trabalho ou em estudo.
 */
export const skills = {
  work: [
    { name: "C# / .NET", usedIn: ["physioflow", "financemove"] },
    { name: "Node.js", usedIn: [] },
    { name: "Angular", usedIn: ["lab-tech"] },
    { name: "TypeScript", usedIn: ["physioflow", "lab-tech", "flixfilme"] },
    { name: "PostgreSQL", usedIn: ["physioflow", "financemove"] },
    { name: "Playwright", usedIn: [] },
  ],
  projects: [
    { name: "Next.js", usedIn: ["physioflow", "flixfilme"] },
    { name: "EF Core", usedIn: ["physioflow", "financemove"] },
    { name: "Tailwind", usedIn: ["physioflow", "flixfilme"] },
    { name: "Clean Architecture", usedIn: ["physioflow"] },
  ],
  delivery: [
    { name: "Docker", usedIn: ["physioflow", "financemove"] },
    { name: "GitHub Actions", usedIn: ["physioflow", "financemove", "lab-tech"] },
    { name: "Vercel", usedIn: ["physioflow", "financemove", "flixfilme"] },
    { name: "Railway", usedIn: ["financemove"] },
    { name: "Vitest", usedIn: ["lab-tech"] },
  ],
  basics: [
    { name: "React", usedIn: ["financemove"] },
    { name: "NestJS", usedIn: [] },
    { name: "MongoDB", usedIn: [] },
    { name: "Prisma", usedIn: [] },
    { name: "Drizzle", usedIn: [] },
    { name: "Expo", usedIn: [] },
    { name: "Claude API", usedIn: [] },
  ],
} as const satisfies Record<string, readonly Skill[]>;

export const skillGroups = ["work", "projects", "delivery", "basics"] as const satisfies readonly (keyof typeof skills)[];
