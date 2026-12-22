import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-40">
      <h1 className="text-4xl font-semibold">{t("title")}</h1>
      <Link href="/" className="mt-6 inline-block link">
        {t("back")}
      </Link>
    </section>
  );
}
