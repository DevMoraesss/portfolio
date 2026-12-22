"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { findPlace, galaxies, tour, type GalaxyData, type ProjectData } from "@/content/projects";

const Scene = dynamic(() => import("./universe/scene"), { ssr: false });

function watchTheme(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function watchMotion(notify: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function watchHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

// O destino fica no endereço (#physioflow): dá para mandar o link e o botão voltar do navegador funciona.
function travel(id: string) {
  window.location.hash = id || "universe";
}

// Sem placa de vídeo de verdade o navegador desenha tudo no processador e trava.
function canRender3d() {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

function readCase(id: string) {
  document.getElementById(id)?.scrollIntoView();
}

const mainAction = "cursor-pointer bg-accent px-5 py-2.5 font-semibold text-background hover:bg-foreground";
const quietAction = "cursor-pointer font-medium text-muted hover:text-foreground";

function Trail({ galaxy, project }: { galaxy: GalaxyData; project: ProjectData | null }) {
  const t = useTranslations();
  return (
    <nav aria-label={t("Hero.path")} className="mb-5">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm">
        <li>
          <button type="button" onClick={() => travel("")} className={quietAction}>
            {t("Hero.universe")}
          </button>
        </li>
        <li className="before:mr-2 before:text-muted before:content-['/']">
          {project ? (
            <button type="button" onClick={() => travel(galaxy.id)} className={quietAction}>
              {t(`Galaxies.${galaxy.id}.name`)}
            </button>
          ) : (
            <span aria-current="location">{t(`Galaxies.${galaxy.id}.name`)}</span>
          )}
        </li>
        {project && (
          <li aria-current="location" className="before:mr-2 before:text-muted before:content-['/']">
            {project.name}
          </li>
        )}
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
      <p className="pointer-events-auto mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={() => travel(tour[0].project.id)} className={mainAction}>
          {t("start")}
        </button>
        <button type="button" onClick={() => readCase("projects")} className={quietAction}>
          {t("read")}
        </button>
      </p>
    </>
  );
}

function GalaxyPanel({ galaxy }: { galaxy: GalaxyData }) {
  const t = useTranslations();
  const first = galaxy.projects[0];
  return (
    <>
      <h2 className="text-4xl font-bold tracking-tight wide sm:text-6xl">{t(`Galaxies.${galaxy.id}.name`)}</h2>
      <p className="mt-4 text-lg text-muted">{t(`Galaxies.${galaxy.id}.description`)}</p>
      <p className="pointer-events-auto mt-7">
        <button type="button" onClick={() => travel(first.id)} className={mainAction}>
          {t("Hero.visit", { name: first.name })}
        </button>
      </p>
    </>
  );
}

function ProjectPanel({ project }: { project: ProjectData }) {
  const t = useTranslations();
  const index = tour.findIndex((stop) => stop.project.id === project.id);
  const previous = tour[(index + tour.length - 1) % tour.length].project;
  const next = tour[(index + 1) % tour.length].project;

  return (
    <>
      <h2 className="text-4xl font-bold tracking-tight wide sm:text-5xl">{project.name}</h2>
      <p className="mt-3 font-medium text-accent">{t(`Projects.${project.id}.status`)}</p>
      <p className="mt-3 text-lg">{t(`Projects.${project.id}.summary`)}</p>
      <p className="mt-3 text-muted">{project.stack.join(", ")}</p>
      <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={() => readCase(`case-${project.id}`)} className={mainAction}>
          {t("Hero.explain")}
        </button>
        {"live" in project && (
          <a href={project.live} className="link font-medium">
            {t("Hero.live")}
          </a>
        )}
      </div>
      <p className="pointer-events-auto mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <button type="button" onClick={() => travel(previous.id)} className={quietAction}>
          ← <span className="sr-only">{t("Hero.previous")}: </span>
          {previous.name}
        </button>
        <button type="button" onClick={() => travel(next.id)} className={quietAction}>
          <span className="sr-only">{t("Hero.next")}: </span>
          {next.name} →
        </button>
      </p>
    </>
  );
}

function ProjectMap({ current }: { current: string }) {
  const t = useTranslations();
  return (
    <nav aria-label={t("Hero.map")} className="pointer-events-auto mt-10">
      <ul className="grid gap-x-10 gap-y-4 border-t border-border pt-4 sm:grid-cols-3 lg:flex lg:gap-x-16">
        {galaxies.map((galaxy) => (
          <li key={galaxy.id}>
            <button
              type="button"
              aria-current={galaxy.id === current ? "location" : undefined}
              onClick={() => travel(galaxy.id)}
              className="cursor-pointer font-semibold hover:text-accent aria-[current]:text-accent"
            >
              {t(`Galaxies.${galaxy.id}.name`)}
            </button>
            <ul className="mt-1 flex flex-wrap gap-x-5">
              {galaxy.projects.map((project) => (
                <li key={project.id}>
                  <button
                    type="button"
                    aria-current={project.id === current ? "location" : undefined}
                    onClick={() => travel(project.id)}
                    className="flex cursor-pointer items-center gap-2 py-1.5 text-sm text-muted hover:text-foreground aria-[current]:text-foreground"
                  >
                    <span className="size-2 rounded-full" style={{ background: project.planet.colors[1] }} />
                    {project.name}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Hero() {
  const t = useTranslations("Hero");
  const section = useRef<HTMLElement>(null);
  const [show3d, setShow3d] = useState(false);
  const [visible, setVisible] = useState(true);
  const current = useSyncExternalStore(watchHash, () => window.location.hash.slice(1), () => "");
  const place = useMemo(() => findPlace(current), [current]);
  const { galaxy, project } = place;
  const light = useSyncExternalStore(watchTheme, () => document.documentElement.dataset.theme === "light", () => false);
  const still = useSyncExternalStore(
    watchMotion,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  useEffect(() => {
    const timer = setTimeout(() => setShow3d(canRender3d()), 200);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape" && galaxy) return travel(project ? galaxy.id : "");
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      const here = tour.findIndex((stop) => (project ? stop.project.id === project.id : stop.galaxy.id === galaxy?.id));
      // Fora de um projeto, a seta direita começa pelo primeiro da galáxia em que a pessoa está.
      const next = project ? here + step : step > 0 ? Math.max(here, 0) : here - 1;
      travel(tour[(next + 2 * tour.length) % tour.length].project.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [galaxy, project, visible]);

  return (
    <section ref={section} className="relative isolate flex min-h-dvh flex-col justify-end overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-dvh lg:h-full">
        {show3d && <Scene place={place} onTravel={travel} light={light} still={still} visible={visible} />}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background from-35% to-transparent to-55% lg:bg-linear-to-r lg:from-12% lg:to-44%" />
      </div>

      <div className="pointer-events-none mx-auto w-full max-w-7xl px-6 pt-[50vh] pb-8 lg:pt-24">
        <div className="max-w-md">
          {galaxy && (
            <div className="pointer-events-auto">
              <Trail galaxy={galaxy} project={project} />
            </div>
          )}
          <div aria-live="polite">
            {project ? <ProjectPanel project={project} /> : galaxy ? <GalaxyPanel galaxy={galaxy} /> : <UniversePanel />}
          </div>
        </div>
        <ProjectMap current={current} />
        {show3d && (
          <p className="mt-4 text-sm text-muted">
            <span className="pointer-coarse:hidden">{t("hintMouse")}</span>
            <span className="hidden pointer-coarse:inline">{t("hintTouch")}</span>
          </p>
        )}
      </div>
    </section>
  );
}
