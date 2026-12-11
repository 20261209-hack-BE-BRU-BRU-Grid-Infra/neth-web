import { useState } from "react";
import { Button, Icon } from "neth-web-ui-components";
import { distinctSources } from "@/features/briefs/evidence";
import { SourceLinks } from "@/features/briefs/SourceLinks";
import { marketName } from "@/features/geography/markets";
import type { Locale } from "@/features/preferences/locale";
import { boardCopy, stepLabel } from "./copy";
import { isAgentId, type EvidenceCard, type Task, type ToolTarget, type Translation } from "./model";
import styles from "./WorkBoard.module.css";

function Narration({ item, locale }: { item: Translation; locale: Locale }) {
  const [failed, setFailed] = useState(false);
  const t = boardCopy[locale];
  return <>{item.audio && <div className={styles.audio}><span>{t.listen}</span>
    <audio aria-label={t.listen} controls preload="none" src={item.audio}
      onCanPlay={() => setFailed(false)} onError={() => setFailed(true)}/>
  </div>}
    {(failed || item.unavailable) && <p role="status" className={styles.muted}>{t.audioUnavailable}</p>}
  </>;
}

function Evidence({ cards, answer, locale }: { cards: EvidenceCard[]; answer: string; locale: Locale }) {
  const content = cards.filter(card => card.sources.length || card.body !== answer);
  if (!content.length) return null;
  return <details className={styles.evidence}><summary>{boardCopy[locale].evidence} <span>{content.length}</span></summary>
    {content.map((card, index) => <div key={index} className={styles.card}>
      <strong lang={card.locale}>{card.title}</strong>
      {card.body !== answer && <p lang={card.locale}>{card.body}</p>}
      <SourceLinks sources={distinctSources(card.sources)} locale={locale}/>
    </div>)}
  </details>;
}

export function TaskItem({ task, locale, initialOpen, onOpen }: {
  task: Task; locale: Locale; initialOpen: boolean; onOpen: (target: ToolTarget) => void;
}) {
  const t = boardCopy[locale];
  const [expanded, setExpanded] = useState<boolean | null>(null);
  const open = expanded ?? initialOpen;
  const current = task.status === "pending" && task.steps.some(step => step.status === "running") ? "running" : task.status;
  const agentName = isAgentId(task.agent) ? t.agentNames[task.agent] : task.agent;
  const answer = task.answer;
  return <details className={styles.task} data-status={current} open={open}>
    <summary onClick={event => { event.preventDefault(); setExpanded(!open); }}>
      <Icon name="chevron-right" size={16}/>
      <span className={styles.question}><bdi lang={task.locale}>{task.text}</bdi></span>
      <span className={styles.status}>{t[current]}</span>
    </summary>
    {open && <div className={styles.body}>
      <dl className={styles.inputs} aria-label={t.inputs}>
        <dt>{t.user}</dt><dd>{task.author ? <><bdi>{task.author.label}</bdi> <code title={task.author.id}>#{task.author.id.slice(0, 8)}</code></> : t.unknownActor}</dd>
        <dt>{t.agent}</dt><dd><bdi>{agentName}</bdi> <code>#{task.agent}</code></dd>
        <dt>{t.language}</dt><dd>{new Intl.DisplayNames(locale, { type: "language" }).of(task.locale)} <code>{task.locale}</code></dd>
        {task.country && <><dt>{t.country}</dt><dd>{marketName(task.country, locale)} <code>{task.country}</code></dd></>}
      </dl>
      {task.steps.length > 0 && <section><h4>{t.plan}</h4><ol className={styles.steps}>
        {task.steps.map(step => <li key={step.id} data-status={step.status}>
          <div><strong><bdi>{stepLabel(step, locale)}</bdi></strong><span className={styles.status}>{t[step.status]}</span></div>
          {step.detail && <p><bdi>{step.detail}</bdi></p>}
        </li>)}
      </ol></section>}
      {task.error && <p className={styles.problem}>{task.error}</p>}
      {answer && <section>
        <h4>{t.answer}</h4>
        <p lang={answer.summary?.locale ?? task.locale} className={styles.answer}>{answer.text}</p>
        <Evidence cards={answer.cards.filter(card => !answer.summary || !card.locale || card.locale === answer.summary.locale)} answer={answer.text} locale={locale}/>
        {answer.targets.length > 0 && <div className={styles.artifacts}>
          {answer.targets.map(target => <Button key={[target.tool, target.artifact, target.country].join(":")} variant="secondary" onClick={() => onOpen(target)}>
            <Icon name="arrow-up-right" size={16}/>{target.tool === "map" ? t.openMap : target.tool === "brief" ? t.openBrief : t.openPresentation}
          </Button>)}
        </div>}
        {answer.summary && <Narration item={answer.summary} locale={locale}/>}
        {answer.summary?.translations.map(item => <section key={item.locale} className={styles.translation}>
          <h4>{new Intl.DisplayNames(locale, { type: "language" }).of(item.locale)}</h4>
          <p lang={item.locale} className={styles.answer}>{item.text}</p>
          <Evidence cards={answer.cards.filter(card => card.locale === item.locale)} answer={item.text} locale={locale}/>
          <Narration item={item} locale={locale}/>
        </section>)}
      </section>}
    </div>}
  </details>;
}
