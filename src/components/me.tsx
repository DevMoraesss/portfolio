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

type Job = { company: string; role: string; period?: string; summary: string; items: string[] };

function Experience({ detailed }: { detailed: boolean }) {
  const t = useTranslations("Me.experience");
  return (
    <>
      <ol className={detailed ? "space-y-10" : "space-y-4 text-base leading-normal"}>
        {(t.raw("jobs") as Job[]).map(({ company, role, period, summary, items }) => (
          <li key={company}>
            <p className={`font-semibold ${detailed ? "text-xl" : ""}`}>{company}</p>
            <p className={detailed ? "" : "text-sm"}>{role}</p>
            {period && <p className="text-sm text-muted">{period}</p>}
            {detailed ? (
              <ul className="mt-3 list-disc space-y-3 pl-5 marker:text-accent">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted">{summary}</p>
            )}
          </li>
        ))}
      </ol>
      {!detailed && (
        <p className="mt-4 text-base">
          <a href="#about-experience" className="link">
            {t("more")}
          </a>
        </p>
      )}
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
      return <Experience detailed={detailed} />;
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
        <div key={stop} id={`about-${stop}`} className="scroll-mt-16 border-t border-border py-10 lg:grid lg:grid-cols-[18rem_1fr] lg:gap-16">
          <h3 className="text-2xl font-bold tracking-tight wide">{t(`${stop}.title`)}</h3>
          <div className="mt-5 max-w-3xl text-lg leading-relaxed lg:mt-0">
            <MeContent stop={stop} detailed />
          </div>
        </div>
      ))}
    </section>
  );
}
