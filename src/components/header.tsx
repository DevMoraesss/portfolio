import { useLocale, useTranslations } from "next-intl";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const t = useTranslations("Header");
  const locale = useLocale();
  // Links comuns, sem o Link do Next: é a mudança do # no navegador que move a câmera.
  const links = [
    { name: t("universe"), href: `/${locale}#universe` },
    { name: t("about"), href: `/${locale}#juan` },
    { name: t("projects"), href: `/${locale}#projects` },
    { name: t("contact"), href: `/${locale}#juan/contact` },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-20 bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <a href={`/${locale}#universe`} className="font-semibold">
          Juan Moraes
        </a>
        <nav aria-label={t("menu")} className="ml-auto hidden gap-7 md:flex">
          {links.map(({ name, href }) => (
            <a key={href} href={href} className="text-muted hover:text-foreground">
              {name}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
