"use client";

import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { useState } from "react";
import type { Locale } from "@/features/preferences/locale";
import type { Destination } from "./useWorkspaceEntry";
import { workflowCopy, type Workflow } from "./workflowCopy";
import s from "./WorkflowStyles.module.css";

const previews = {
  markets: { image: "/landing/market-history.png", width: 1100, height: 436, destination: "/workspace/markets" },
  briefs: { image: "/deck/market-evidence.png", width: 1276, height: 830, destination: "/workspace/briefs" },
  presentations: { image: "/landing/presentation-slide.png", width: 1384, height: 650, destination: "/workspace/presentations" },
} as const;
const choices = ["markets", "briefs", "presentations"] as const;

type PreviewProps = { locale: Locale; pending: Destination | null; enter: (path: Destination) => void; busy: string };

export function WorkflowPreview({ locale, pending, enter, busy }: PreviewProps) {
  const [selected, select] = useState<Workflow>("markets");
  const copy = workflowCopy[locale];
  const example = copy.examples[selected];
  const preview = previews[selected];
  return <section className={s.explorer} aria-labelledby="workflow-preview-title">
    <div className={s.choices}>
      <h2 id="workflow-preview-title">{copy.heading}</h2>
      <fieldset aria-labelledby="workflow-preview-title">
        {choices.map(choice => <label className={s.choice} key={choice}>
          <input type="radio" name="workflow-preview" checked={choice === selected}
            aria-controls="workflow-preview" onChange={() => select(choice)} />
          <span>{copy.examples[choice].choice}</span>
          <Icon name={choice === selected ? "check" : "plus"} size={19}/>
        </label>)}
      </fieldset>
    </div>
    <figure className={s.preview} id="workflow-preview">
      <div className={s.screen}><img key={selected} src={preview.image} width={preview.width} height={preview.height} alt="" loading="lazy" /></div>
      <figcaption>
        <div aria-live="polite"><h3>{example.title}</h3><p>{example.detail}</p></div>
        <button type="button" data-destination={preview.destination} disabled={pending !== null} onClick={() => enter(preview.destination)}>
          {pending === preview.destination ? busy : example.action}<Icon name="arrow-right" size={16}/>
        </button>
      </figcaption>
    </figure>
  </section>;
}

export function ProcurementCase({ locale }: { locale: Locale }) {
  const copy = workflowCopy[locale];
  return <section className={s.caseStudy} aria-labelledby="case-study-title">
    <div className={s.caseText}>
      <h2 id="case-study-title">{copy.caseTitle}</h2>
      <p>{copy.caseDetail}</p>
      <Link href="/deck/neth-deck">{copy.caseAction}<Icon name="arrow-up-right" size={18}/></Link>
    </div>
    <img src="/deck/transmission.jpg" alt="" loading="lazy" className={s.casePhoto} />
  </section>;
}
