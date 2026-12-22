"use client";

import { useTranslations } from "next-intl";
import { Features, Flow, ProjectLinks } from "./cases";
import { MeContent } from "./me";
import {
  findPlace,
  juan,
  pathOf,
  projects,
  projectStops,
  tour,
  type Juan,
  type JuanStop,
  type Place,
  type Project,
  type ProjectStop,
} from "@/content/universe";

const mainAction = "inline-block bg-accent px-5 py-2.5 font-semibold text-background hover:bg-foreground";
const quietAction = "font-medium text-muted hover:text-foreground";

/** Nome de cada lugar no idioma da página. */
export function usePlaceName() {
  const t = useTranslations();
  return (place: Place) => {
    if (!place.galaxy) return t("Hero.universe");
    if (place.galaxy.kind === "juan") return place.stop ? t(`Me.${place.stop as JuanStop}.title`) : t("Me.name");
    return place.stop ? t(`Stops.${place.stop as ProjectStop}`) : place.galaxy.name;
  };
}

export function Trail({ place }: { place: Place }) {
  const t = useTranslations("Hero");
  const nameOf = usePlaceName();
  if (!place.galaxy) return null;
  const parents = [findPlace(""), ...(place.stop ? [findPlace(place.galaxy.id)] : [])];

  return (
    <nav aria-label={t("path")} className="mb-5">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm">
        {parents.map((parent) => (
          <li key={pathOf(parent)} className="after:ml-2 after:text-muted after:content-['/']">
            <a href={`#${pathOf(parent)}`} className={quietAction}>
              {nameOf(parent)}
            </a>
          </li>
        ))}
        <li aria-current="location">{nameOf(place)}</li>
      </ol>
    </nav>
  );
}

function UniversePanel() {
  const t = useTranslations("Hero");
  return (
    <>
      <h1 className="text-5xl leading-none font-bold tracking-tight wide sm:text-7xl">
        Juan
        <br />
        Moraes
      </h1>
      <p className="mt-5 text-xl font-medium">{t("role")}</p>
      <p className="mt-2 text-muted">{t("availability")}</p>
      <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href="#juan" className={mainAction}>
          {t("start")}
        </a>
        <a href="#projects" className={quietAction}>
          {t("read")}
        </a>
      </p>
    </>
  );
}

function StopLinks({ galaxy, stops }: { galaxy: Juan | Project; stops: readonly { id: string; name: string }[] }) {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-x-6 border-t border-border pt-3">
      {stops.map(({ id, name }) => (
        <li key={id}>
          <a href={`#${galaxy.id}/${id}`} className="block py-1.5 font-medium hover:text-accent">
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}

function JuanPanel() {
  const t = useTranslations("Me");
  return (
    <>
      <h2 className="text-4xl font-bold tracking-tight wide sm:text-5xl">{t("name")}</h2>
      <p className="mt-4 text-lg">{t("summary")}</p>
      <StopLinks galaxy={juan} stops={juan.stops.map(({ id }) => ({ id, name: t(`${id}.title`) }))} />
    </>
  );
}

function ProjectPanel({ project }: { project: Project }) {
  const t = useTranslations();
  return (
    <>
      <h2 className="text-4xl font-bold tracking-tight wide sm:text-5xl">{project.name}</h2>
      <p className="mt-3 font-medium text-accent">{t(`Projects.${project.id}.status`)}</p>
      <p className="mt-3 text-lg">{t(`Projects.${project.id}.summary`)}</p>
      <StopLinks galaxy={project} stops={projectStops.map((id) => ({ id, name: t(`Stops.${id}`) }))} />
      <p className="mt-4">
        <a href={`#case-${project.id}`} className={quietAction}>
          {t("Hero.explain")}
        </a>
      </p>
    </>
  );
}

function ProjectStopContent({ project, stop }: { project: Project; stop: ProjectStop }) {
  const t = useTranslations("Projects");
  switch (stop) {
    case "features":
      return <Features project={project} />;
    case "flow":
      return <Flow project={project} />;
    case "stack":
      return (
        <>
          <ul className="mb-6 space-y-2">
            {project.stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <ProjectLinks project={project} />
        </>
      );
    default:
      return <p>{t(`${project.id}.${stop}`)}</p>;
  }
}

function StopPanel({ place }: { place: Place }) {
  const nameOf = usePlaceName();
  return (
    <>
      <h2 className="text-3xl font-bold tracking-tight wide sm:text-4xl">{nameOf(place)}</h2>
      <div className="mt-5 leading-relaxed lg:text-lg">
        {place.galaxy?.kind === "juan" && place.stop && <MeContent stop={place.stop as JuanStop} />}
        {place.galaxy?.kind === "project" && place.stop && (
          <ProjectStopContent project={place.galaxy} stop={place.stop as ProjectStop} />
        )}
      </div>
    </>
  );
}

function Steps({ place }: { place: Place }) {
  const t = useTranslations("Hero");
  const nameOf = usePlaceName();
  const index = tour.indexOf(place);
  const previous = tour[index - 1] ?? findPlace("");
  const next = tour[index + 1] ?? findPlace("");
  // Ao mudar de galáxia, "Tecnologias" sozinho não diz de qual projeto: mostra o nome da galáxia.
  const label = (other: Place) =>
    nameOf(other.galaxy && other.galaxy !== place.galaxy ? findPlace(other.galaxy.id) : other);

  return (
    <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      <a href={`#${pathOf(next)}`} className={mainAction}>
        <span className="sr-only">{t("next")}: </span>
        {label(next)} →
      </a>
      <a href={`#${pathOf(previous)}`} className={quietAction}>
        ← <span className="sr-only">{t("previous")}: </span>
        {label(previous)}
      </a>
    </p>
  );
}

export function Panel({ place }: { place: Place }) {
  if (!place.galaxy) return <UniversePanel />;
  return (
    <>
      {place.stop ? <StopPanel place={place} /> : place.galaxy.kind === "juan" ? <JuanPanel /> : <ProjectPanel project={place.galaxy} />}
      <Steps place={place} />
    </>
  );
}

export function UniverseMap({ place }: { place: Place }) {
  const t = useTranslations("Hero");
  const nameOf = usePlaceName();

  return (
    <nav aria-label={t("map")} className="mt-8 border-t border-border pt-3">
      <ul className="flex flex-wrap gap-x-6">
        {[juan, ...projects].map((galaxy) => (
          <li key={galaxy.id}>
            <a
              href={`#${galaxy.id}`}
              aria-current={place.galaxy?.id === galaxy.id ? "location" : undefined}
              className="flex items-center gap-2 py-1.5 text-sm font-medium text-muted hover:text-foreground aria-[current]:text-foreground"
            >
              <span className="size-2 rounded-full" style={{ background: galaxy.color }} />
              {nameOf(findPlace(galaxy.id))}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
