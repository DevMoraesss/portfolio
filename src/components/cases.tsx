import { useTranslations } from "next-intl";
import { galaxies, type ProjectData } from "@/content/projects";

function Flow({ project, label }: { project: ProjectData; label: string }) {
  const t = useTranslations("Projects");
  const steps = t.raw(`${project.id}.steps`) as string[];
  const color = project.planet.colors[1];

  return (
    <ol aria-label={label} className="mt-10 grid gap-y-5 sm:auto-cols-fr sm:grid-flow-col">
      {steps.map((step, index) => (
        <li key={step} className="relative pl-7 sm:pt-7 sm:pr-4 sm:pl-0">
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-3 left-[5px] h-[calc(100%+1.25rem)] w-px bg-border sm:top-[5px] sm:left-0 sm:h-px sm:w-full"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute top-1.5 left-0 size-[11px] rounded-full sm:top-0"
            style={{ background: color }}
          />
          {step}
        </li>
      ))}
    </ol>
  );
}

function Case({ project }: { project: ProjectData }) {
  const t = useTranslations();
  const text = (["problem", "solution", "challenge"] as const).map((key) => ({
    title: t(`Cases.${key}`),
    body: t(`Projects.${project.id}.${key}`),
  }));

  return (
    <article id={`case-${project.id}`} className="scroll-mt-8 border-t border-border py-12 lg:grid lg:grid-cols-[18rem_1fr] lg:gap-16">
      <div>
        <h4 className="text-3xl font-bold tracking-tight wide">{project.name}</h4>
        <p className="mt-2 font-medium text-accent">{t(`Projects.${project.id}.status`)}</p>
        <p className="mt-4 text-muted">{project.stack.join(", ")}</p>
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-medium">
          {"live" in project && (
            <a href={project.live} aria-label={`${t("Hero.live")}: ${project.name}`} className="link">
              {t("Hero.live")}
            </a>
          )}
          {"repo" in project && (
            <a href={project.repo} aria-label={`${t("Hero.code")}: ${project.name}`} className="link">
              {t("Hero.code")}
            </a>
          )}
        </p>
      </div>
      <div className="mt-8 lg:mt-1">
        <p className="max-w-2xl text-xl leading-relaxed">{t(`Projects.${project.id}.summary`)}</p>
        <Flow project={project} label={t("Cases.flow")} />
        <dl className="mt-10 grid gap-8 md:grid-cols-3">
          {text.map(({ title, body }) => (
            <div key={title}>
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export function Cases() {
  const t = useTranslations();

  return (
    <section id="projects" className="mx-auto w-full max-w-7xl scroll-mt-8 px-6 py-20">
      <h2 className="text-5xl font-bold tracking-tight wide">{t("Cases.title")}</h2>
      <p className="mt-4 max-w-xl text-lg text-muted">{t("Cases.intro")}</p>
      {galaxies.map((galaxy) => (
        <div key={galaxy.id} className="mt-16">
          <h3 className="mb-6 text-xl font-semibold">{t(`Galaxies.${galaxy.id}.name`)}</h3>
          {galaxy.projects.map((project) => (
            <Case key={project.id} project={project} />
          ))}
        </div>
      ))}
    </section>
  );
}
