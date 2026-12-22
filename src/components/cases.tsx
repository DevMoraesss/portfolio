import { useTranslations } from "next-intl";
import { projects, type Project } from "@/content/universe";

export function ProjectLinks({ project }: { project: Project }) {
  const t = useTranslations("Hero");
  return (
    <p className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
      {"live" in project && (
        <a href={project.live} aria-label={`${t("live")}: ${project.name}`} className="link">
          {t("live")}
        </a>
      )}
      {"repo" in project && (
        <a href={project.repo} aria-label={`${t("code")}: ${project.name}`} className="link">
          {t("code")}
        </a>
      )}
    </p>
  );
}

export function Flow({ project, wide = false }: { project: Project; wide?: boolean }) {
  const t = useTranslations();
  const steps = t.raw(`Projects.${project.id}.steps`) as string[];

  return (
    <ol aria-label={t("Stops.flow")} className={`grid gap-y-5 ${wide ? "sm:auto-cols-fr sm:grid-flow-col" : ""}`}>
      {steps.map((step, index) => (
        <li key={step} className={`relative pl-7 ${wide ? "sm:pt-7 sm:pr-4 sm:pl-0" : ""}`}>
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={`absolute top-3 left-[5px] h-[calc(100%+1.25rem)] w-px bg-border ${
                wide ? "sm:top-[5px] sm:left-0 sm:h-px sm:w-full" : ""
              }`}
            />
          )}
          <span
            aria-hidden="true"
            className={`absolute top-1.5 left-0 size-[11px] rounded-full ${wide ? "sm:top-0" : ""}`}
            style={{ background: project.look.colors[1] }}
          />
          {step}
        </li>
      ))}
    </ol>
  );
}

export function Features({ project }: { project: Project }) {
  const t = useTranslations("Projects");
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-accent">
      {(t.raw(`${project.id}.features`) as string[]).map((feature) => (
        <li key={feature}>{feature}</li>
      ))}
    </ul>
  );
}

function Case({ project }: { project: Project }) {
  const t = useTranslations();

  return (
    <article id={`case-${project.id}`} className="scroll-mt-20 border-t border-border py-12 lg:grid lg:grid-cols-[18rem_1fr] lg:gap-16">
      <div>
        <h3 className="text-3xl font-bold tracking-tight wide">{project.name}</h3>
        <p className="mt-2 font-medium text-accent">{t(`Projects.${project.id}.status`)}</p>
        <p className="mt-4 mb-5 text-muted">{project.stack.join(", ")}</p>
        <ProjectLinks project={project} />
        <a href={`#${project.id}`} className="mt-3 inline-block font-medium text-muted hover:text-foreground">
          ↑ {t("Cases.back")}
        </a>
      </div>
      <div className="mt-8 lg:mt-1">
        <p className="mb-10 max-w-2xl text-xl leading-relaxed">{t(`Projects.${project.id}.summary`)}</p>
        <Flow project={project} wide />
        <dl className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {(["problem", "solution", "features", "challenge"] as const).map((stop) => (
            <div key={stop}>
              <dt className="font-semibold">{t(`Stops.${stop}`)}</dt>
              <dd className="mt-2 leading-relaxed text-muted">
                {stop === "features" ? <Features project={project} /> : t(`Projects.${project.id}.${stop}`)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export function Cases() {
  const t = useTranslations("Cases");

  return (
    <section id="projects" className="mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-20">
      <h2 className="text-5xl font-bold tracking-tight wide">{t("title")}</h2>
      <p className="mt-4 mb-12 max-w-xl text-lg text-muted">{t("intro")}</p>
      {projects.map((project) => (
        <Case key={project.id} project={project} />
      ))}
    </section>
  );
}
