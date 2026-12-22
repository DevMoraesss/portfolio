import { useTranslations } from "next-intl";
import { skillGroups, skills } from "@/content/skills";
import { projects, type JuanStop } from "@/content/universe";

const contacts = {
  email: "juanmoraes651@gmail.com",
  linkedin: "https://www.linkedin.com/in/juan-moraes-63ab63268/",
  github: "https://github.com/DevMoraesss",
};

function About() {
  const t = useTranslations("Me.about");
  return (
    <div className="space-y-3">
      {(t.raw("paragraphs") as string[]).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}

function Experience() {
  const t = useTranslations("Me.experience");
  return (
    <>
      <p className="font-semibold">{t("role")}</p>
      <ul className="mt-3 list-disc space-y-3 pl-5 marker:text-accent">
        {(t.raw("items") as string[]).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function Skills({ detailed }: { detailed: boolean }) {
  const t = useTranslations("Me.skills");
  return (
    <dl className={detailed ? "grid gap-x-10 gap-y-8 sm:grid-cols-2" : "space-y-3"}>
      {skillGroups.map((group) => (
        <div key={group}>
          <dt className="font-semibold">{t(`groups.${group}`)}</dt>
          {detailed ? (
            skills[group].map(({ name, usedIn }) => (
              <dd key={name} className="mt-2">
                {name}
                {usedIn.length > 0 && (
                  <span className="block text-sm text-muted">
                    {t("usedIn")}{" "}
                    {usedIn.map((id, index) => (
                      <span key={id}>
                        {index > 0 && ", "}
                        <a href={`#${id}`} className="underline underline-offset-4 hover:text-foreground">
                          {projects.find((project) => project.id === id)?.name}
                        </a>
                      </span>
                    ))}
                  </span>
                )}
              </dd>
            ))
          ) : (
            <dd className="text-muted">{skills[group].map(({ name }) => name).join(", ")}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}

function Education() {
  const t = useTranslations("Me.education");
  return (
    <div className="space-y-3">
      <p>
        <span className="block font-semibold">{t("course")}</span>
        <span className="text-muted">{t("date")}</span>
      </p>
      <p>{t("capstone")}</p>
      <p>{t("english")}</p>
    </div>
  );
}

function Contact() {
  const t = useTranslations("Me.contact");
  return (
    <>
      <p>{t("text")}</p>
      <ul className="mt-4 space-y-2 font-medium">
        <li>
          <a href={`mailto:${contacts.email}`} aria-label={`${t("email")}: ${contacts.email}`} className="link">
            {contacts.email}
          </a>
        </li>
        <li>
          <a href={contacts.linkedin} className="link">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={contacts.github} className="link">
            GitHub
          </a>
        </li>
      </ul>
    </>
  );
}

/** O mesmo conteúdo aparece no planeta (resumido) e na seção da página (detalhado). */
export function MeContent({ stop, detailed = false }: { stop: JuanStop; detailed?: boolean }) {
  switch (stop) {
    case "about":
      return <About />;
    case "experience":
      return <Experience />;
    case "skills":
      return <Skills detailed={detailed} />;
    case "education":
      return <Education />;
    case "contact":
      return <Contact />;
  }
}

export function MeSection() {
  const t = useTranslations("Me");
  const rows: JuanStop[] = ["about", "experience", "skills", "education", "contact"];

  return (
    <section id="about" className="mx-auto w-full max-w-7xl scroll-mt-16 px-6 pt-20">
      <h2 className="mb-10 text-5xl font-bold tracking-tight wide">{t("name")}</h2>
      {rows.map((stop) => (
        <div key={stop} className="border-t border-border py-10 lg:grid lg:grid-cols-[18rem_1fr] lg:gap-16">
          <h3 className="text-2xl font-bold tracking-tight wide">{t(`${stop}.title`)}</h3>
          <div className="mt-5 max-w-3xl text-lg leading-relaxed lg:mt-0">
            <MeContent stop={stop} detailed />
          </div>
        </div>
      ))}
    </section>
  );
}
