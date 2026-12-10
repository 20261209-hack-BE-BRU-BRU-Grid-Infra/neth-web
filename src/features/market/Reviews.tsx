import { Button, Icon, Panel, StatusBadge } from "neth-web-ui-components";
import { useState } from "react";
import { marketCopy } from "./copy";
import { type Decision, REASONS, type Review, type ReviewReason, reviewReason } from "./dashboard";
import type { Locale } from "./format";
import styles from "./MarketStyles.module.css";
import { reasonLabels } from "./reviewReasons";

interface Props {
  locale: Locale;
  reviews: Review[];
  unavailable: boolean;
  busy?: string;
  problem?: "conflict" | "actionError" | "signIn";
  decide: (id: string, decision: Decision, reason?: ReviewReason) => Promise<void>;
}

function ReviewCard({ review, locale, busy, decide }: Pick<Props, "locale" | "busy" | "decide"> & { review: Review }) {
  const c = marketCopy[locale];
  const reasons = reasonLabels[locale];
  const [reason, setReason] = useState<ReviewReason>();
  const label = { pending: c.pending, approve: c.approved, reject: c.rejected }[review.decision];
  return <li className={styles.review}>
    <StatusBadge tone={review.decision === "approve" ? "positive" : "neutral"}>{label}{review.reason && ` · ${reasons[review.reason]}`}</StatusBadge>
    <p>{review.text}</p>
    {review.decision === "pending" && <div className={styles.actions}>
      <label className={styles.selectLabel}>{reasons.prompt}
        <select value={reason ?? ""} onChange={event => setReason(reviewReason(event.target.value))} disabled={!!busy}>
          <option value="">{reasons.none}</option>
          {REASONS.map(code => <option key={code} value={code}>{reasons[code]}</option>)}
        </select>
      </label>
      <Button variant="secondary" disabled={!!busy} title={c.approveHelp}
        onClick={() => void decide(review.request_id, "approve")}>{c.approve}</Button>
      <Button variant="ghost" disabled={!!busy} title={c.rejectHelp}
        onClick={() => void decide(review.request_id, "reject", reason)}>{c.reject}</Button>
      {busy === review.request_id && <span role="status">{c.submitting}</span>}
    </div>}
  </li>;
}

export function Reviews(props: Props) {
  const { locale, reviews, unavailable, busy, problem, decide } = props;
  const c = marketCopy[locale];
  return <Panel className={styles.panel}>
    <h2><Icon name="clipboard" />{c.reviews}</h2>
    {problem && <p className={styles.note} role="alert">{c[problem]}</p>}
    {unavailable && <p role="status">{c.reviewsUnavailable}</p>}
    {reviews.length === 0 && !unavailable && <p className={styles.note}>{c.emptyReviews}</p>}
    {reviews.some(review => review.decision === "pending") && <p className={styles.note}>{c.approvalHelp}</p>}
    <ul className={styles.list}>{reviews.map(item => (
      <ReviewCard key={item.request_id} review={item} locale={locale} busy={busy} decide={decide} />
    ))}</ul>
  </Panel>;
}
