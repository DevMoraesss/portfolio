"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { projects, type ProjectId } from "@/content/projects";

const Scene = dynamic(() => import("./solar-system/scene"), { ssr: false });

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

// Sem placa de vídeo de verdade o navegador desenha tudo no processador e trava.
function canRender3d() {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

export function Hero() {
  const t = useTranslations("Hero");
  const section = useRef<HTMLElement>(null);
  const [show3d, setShow3d] = useState(false);
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState<ProjectId | null>(null);
  const light = useSyncExternalStore(watchTheme, () => document.documentElement.dataset.theme === "light", () => false);
  const still = useSyncExternalStore(
    watchMotion,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const project = projects.find((p) => p.id === selected);

  useEffect(() => {
    const timer = setTimeout(() => setShow3d(canRender3d()), 200);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <section ref={section} className="relative isolate flex min-h-dvh flex-col justify-end overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {show3d && <Scene selected={selected} onSelect={setSelected} light={light} still={still} visible={visible} />}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background from-35% to-transparent to-55% lg:bg-linear-to-r lg:from-10% lg:to-42%" />
      </div>

      <div className="pointer-events-none mx-auto w-full max-w-7xl px-6 pt-[52vh] pb-8 lg:pt-28 lg:pb-12">
        <div aria-live="polite" className="max-w-md lg:min-h-72">
          {project ? (
            <>
              <h2 className="text-4xl font-bold tracking-tight wide sm:text-5xl">{project.name}</h2>
              <p className="mt-4 text-lg text-muted">{t(`projects.${project.id}`)}</p>
              <p className="pointer-events-auto mt-6 flex flex-wrap gap-x-6 gap-y-2 font-medium">
                {"live" in project && (
                  <a href={project.live} className="link">
                    {t("live")}
                  </a>
                )}
                <a href={project.repo} className="link">
                  {t("code")}
                </a>
                <button type="button" onClick={() => setSelected(null)} className="cursor-pointer text-muted hover:text-foreground">
                  {t("back")}
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 className="text-5xl leading-none font-bold tracking-tight wide sm:text-7xl">
                Juan
                <br />
                Moraes
              </h1>
              <p className="mt-5 text-xl font-medium">{t("role")}</p>
              <p className="mt-2 text-muted">{t("availability")}</p>
            </>
          )}
        </div>

        <nav aria-label={t("projectsLabel")} className="pointer-events-auto mt-8 lg:mt-12">
          <ul className="grid grid-cols-2 gap-x-6 border-t border-border sm:flex sm:gap-x-10">
            {projects.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={p.id === selected}
                  onClick={() => setSelected(p.id === selected ? null : p.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 py-3 text-muted hover:text-foreground aria-pressed:text-foreground"
                >
                  <span className="size-2.5 rounded-full" style={{ background: p.planet.colors[1] }} />
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
