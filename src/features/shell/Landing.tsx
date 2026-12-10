"use client";

import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { SignIn } from "@/features/auth/SignIn";
import { usePreferences } from "@/features/preferences/Preferences";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

const AREAS = [
  { title: "sources", text: "sourceText", icon: "evidence" },
  { title: "procurement", text: "materialText", icon: "cable" },
  { title: "partners", text: "partnerText", icon: "network" },
] as const;

export function Landing() {
  const {locale} = usePreferences();
  const copy = COPY[locale];
  return <main id="main-content" className={s.page}>
    <section className={s.hero}>
      <img className={s.heroImage} alt={copy.imageAlt} src="/deck/transmission.jpg" width={960} height={640} fetchPriority="high" decoding="sync" />
      <div className={s.heroShade} aria-hidden="true"/>
      <div className={s.heroContent}>
        <p className={s.kicker}><span className={s.indicator}/>{copy.market}</p>
        <h1>{copy.title}</h1>
        <p className={s.lead}>{copy.intro}</p>
        <div className={s.actions}><SignIn/><Link href="/login" className={s.textLink}>{copy.signIn}<Icon name="chevron-right" size={18}/></Link></div>
      </div>
      <div className={s.caption}><Icon name="network" size={16}/>{copy.coverage}</div>
    </section>
    <section aria-label={copy.market} className={s.areaGrid}>
      {AREAS.map(area => <article className={s.area} key={area.title}>
        <span className={s.circle}><Icon name={area.icon} size={20}/></span>
        <h2>{copy[area.title]}</h2><p>{copy[area.text]}</p>
      </article>)}
    </section>
  </main>;
}

export function Login() {
  const {locale} = usePreferences();
  const copy = COPY[locale];
  return <main id="main-content" className={s.loginPage}><section className={s.loginPanel}>
    <span className={s.circle}><Icon name="login" size={22}/></span>
    <h1>{copy.loginTitle}</h1><p>{copy.loginIntro}</p><SignIn showForm/>
  </section></main>;
}
