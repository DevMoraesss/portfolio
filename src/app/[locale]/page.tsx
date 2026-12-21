import type { Locale } from "next-intl";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale);
  const t = useTranslations("Hero");

  return (
    <section>
      <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">Juan Moraes</h1>
      <p className="mt-4 text-2xl text-accent">{t("role")}</p>
      <p className="mt-8 max-w-xl text-lg text-muted">{t("availability")}</p>
    </section>
  );
}
