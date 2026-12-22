import type { Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Cases } from "@/components/cases";
import { Hero } from "@/components/hero";
import { MeSection } from "@/components/me";

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale);

  return (
    <>
      <Hero />
      <MeSection />
      <Cases />
    </>
  );
}
