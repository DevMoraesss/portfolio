"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Controls, Panel, Trail, UniverseMap } from "./panels";
import { findPlace, neighborsOf, parentOf, pathOf } from "@/content/universe";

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

// O destino fica no endereço (#physioflow/challenge): dá para mandar o link, e o botão voltar funciona.
function travel(path: string) {
  window.location.hash = path;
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
  const path = useSyncExternalStore(watchHash, () => window.location.hash.slice(1), () => "");
  const place = findPlace(path);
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

  // Um link para um lugar do universo, clicado lá embaixo na página, traz a pessoa de volta à cena.
  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.slice(1);
      if (findPlace(hash).galaxy || hash === "universe") section.current?.scrollIntoView();
    };
    // Clicar no link do lugar em que já se está não muda o endereço, então a volta à cena é feita aqui.
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.hash && link.hash === window.location.hash) onHash();
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const parent = parentOf(place);
      const { previous, next } = neighborsOf(place);
      if (event.key === "Escape" && parent) travel(pathOf(parent));
      if (event.key === "ArrowLeft") travel(pathOf(previous));
      if (event.key === "ArrowRight") travel(pathOf(next));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [place, visible]);

  return (
    <section ref={section} className="relative isolate flex min-h-dvh flex-col justify-end overflow-clip">
      <div className="absolute inset-x-0 top-0 -z-10 h-dvh lg:h-full">
        {show3d && <Scene place={place} onTravel={travel} light={light} still={still} visible={visible} />}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background from-35% to-transparent to-55% lg:bg-linear-to-r lg:from-26% lg:to-50%" />
      </div>

      {/* Só os links e botões recebem o clique: o resto passa direto para a cena. */}
      <div className="pointer-events-none mx-auto w-full max-w-7xl px-6 pt-[50vh] pb-4 lg:pt-24 [&_a]:pointer-events-auto">
        <div className="max-w-md">
          <Trail place={place} />
          <div aria-live="polite">
            <Panel place={place} />
          </div>
        </div>
        <UniverseMap place={place} />
        {show3d && (
          <p className="mt-3 text-sm text-muted">
            <span className="pointer-coarse:hidden">{t("hintMouse")}</span>
            <span className="hidden pointer-coarse:inline">{t("hintTouch")}</span>
          </p>
        )}
      </div>
      <Controls place={place} />
    </section>
  );
}
