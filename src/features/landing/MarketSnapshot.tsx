import { Icon } from "neth-web-ui-components";
import type { Locale } from "@/features/preferences/locale";
import { landingCopy } from "./copy";
import s from "./SnapshotStyles.module.css";

// Published EU-27 copper production prices from Eurostat sts_inpp_m, NACE C24.44.
const observations = [122.7, 128.5, 138.4, 136.8, 138.5, 139.6, 144.7, 146.5, 148, 153.2, 155.1, 160];
const source = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m?freq=M&indic_bt=PRC_PRR&nace_r2=C2444&s_adj=NSA&unit=I21&geo=EU27_2020&sinceTimePeriod=2025-11&untilTimePeriod=2026-10";
const photo = "https://commons.wikimedia.org/wiki/File:150_kV_3-Phase_Submarine_Cable.jpg";
const last = observations.length - 1;
const points = observations.map((value, index) => [4 + index * 352 / last, 70 - (value - 120) * 1.6]);

function PriceChart({ start, end }: { start: string; end: string }) {
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");
  return <div className={s.chart} aria-hidden="true">
    <svg viewBox="0 0 360 76" preserveAspectRatio="none">
      <defs><linearGradient id="copper-area" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity=".28"/>
        <stop offset="100%" stopColor="currentColor" stopOpacity="0"/>
      </linearGradient></defs>
      {[8, 38, 68].map(y => <line key={y} x1="0" x2="360" y1={y} y2={y} className={s.gridLine}/>)}
      <polygon points={`4,76 ${line} 356,76`} fill="url(#copper-area)"/>
      <polyline points={line} className={s.trace}/>
      <circle cx={points[last][0]} cy={points[last][1]} r="3" fill="currentColor"/>
    </svg>
    <div className={s.dates}><span>{start}</span><span>{end}</span></div>
  </div>;
}

export function MarketSnapshot({locale}: {locale: Locale}) {
  const copy = landingCopy[locale];
  const month = new Intl.DateTimeFormat(locale, {month: "short", year: "numeric", timeZone: "UTC"});
  const number = new Intl.NumberFormat(locale, {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const periods = observations.map((_, index) => month.format(new Date(Date.UTC(2025, 10 + index, 1))));
  return <figure className={s.snapshot} aria-labelledby="copper-title">
    <div className={s.summary}>
      <div className={s.labels}>
        <p className={s.eyebrow}><Icon name="activity" size={16}/>{copy.marketLabel}</p>
        <h2 id="copper-title">{copy.signal}</h2>
      </div>
      <div className={s.instrument}>
        <div className={s.dial}><img src="/deck/cable.jpg" width="960" height="540" alt={copy.cableAlt} fetchPriority="high"/></div>
        <span className={s.voltage} aria-hidden="true">150 kV</span>
      </div>
      <div className={s.value}>
        <strong>{number.format(observations[last])}</strong>
        <div><p>{copy.unit}</p><time dateTime="2026-10">{periods[last]}</time></div>
      </div>
    </div>
    <PriceChart start={periods[0]} end={periods[last]}/>
    <figcaption>
      <div className={s.caption}>
        <a href={source} target="_blank" rel="noopener noreferrer">{copy.source} · Eurostat <Icon name="arrow-up-right" size={15}/></a>
        <span>{copy.imputed}</span>
      </div>
      <details className={s.details}>
        <summary>{copy.observations}<Icon name="chevron-down" size={14}/></summary>
        <dl>{observations.map((value, index) => <div key={index}><dt>{periods[index]}</dt><dd>{number.format(value)}</dd></div>)}</dl>
        <p>{copy.photoCrop} · <a href={photo} target="_blank" rel="noopener noreferrer">Eduardo Sanchez</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>
      </details>
    </figcaption>
  </figure>;
}
