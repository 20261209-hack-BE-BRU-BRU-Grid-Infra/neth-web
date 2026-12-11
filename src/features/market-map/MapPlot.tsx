import { memo, useId } from "react";
import { marketName } from "../geography/markets";
import type { Locale } from "../preferences/locale";
import { mapCopy } from "./copy";
import { WORLD_VIEWBOX, type WorldCountry } from "./world-geography";
import styles from "./Map.module.css";

export type MarketPin = { code: string; clients: number; signals: number };

function viewport(country?: WorldCountry) {
  if (!country) return { box: WORLD_VIEWBOX, scale: 1, extent: [0, 0, 720, 360] };
  const [left, top, right, bottom] = country.bounds;
  const width = Math.min(720, Math.max(30, (right - left) * 1.65, (bottom - top) * 2.8));
  const height = width / 2;
  const x = Math.max(0, Math.min(720 - width, (left + right - width) / 2));
  const y = Math.max(0, Math.min(360 - height, (top + bottom - height) / 2));
  return { box: [x, y, width, height].join(" "), scale: width / 720, extent: [x, y, x + width, y + height] };
}

const Land = memo(function Land({ countries, selected, clients }: {
  countries: readonly WorldCountry[]; selected: string; clients: ReadonlySet<string>;
}) {
  return <g fillRule="evenodd" aria-hidden="true">{countries.map(country =>
    <path key={country.code} d={country.path} className={styles.land} data-selected={selected === country.code}
      data-client={clients.has(country.code)} vectorEffect="non-scaling-stroke" />
  )}</g>;
});

type Props = {
  countries: readonly WorldCountry[]; pins: readonly MarketPin[]; clients: ReadonlySet<string>; selected: string;
  focused: boolean; locale: Locale; select: (country: string) => void;
};

export function MapPlot({ countries, pins, clients, focused, selected, locale, select }: Props) {
  const pattern = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const c = mapCopy[locale];
  const index = new Map(countries.map(country => [country.code, country]));
  const { box, scale, extent } = viewport(focused ? index.get(selected) : undefined);
  return <svg className={styles.plot} viewBox={box} role="group" aria-label={c.shape} data-map-view={focused ? selected : "world"}>
    <defs><pattern id={pattern} width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M30 0H0V30" className={styles.gridLine} fill="none" vectorEffect="non-scaling-stroke" />
    </pattern></defs>
    <rect width="720" height="360" fill={`url(#${pattern})`} />
    <Land countries={countries} selected={selected} clients={clients} />
    {pins.map(pin => {
      const country = index.get(pin.code);
      if (!country) return null;
      const [x, y] = country.anchor;
      if (x < extent[0] || x > extent[2] || y < extent[1] || y > extent[3]) return null;
      const label = `${marketName(pin.code, locale)} · ${c.signal}: ${pin.signals} · ${c.clients}: ${pin.clients}`;
      return <g key={pin.code} role="button" tabIndex={0} aria-label={label} aria-pressed={selected === pin.code}
        data-map-country={pin.code} data-client-count={pin.clients} data-signal-count={pin.signals} className={styles.pin}
        transform={`translate(${x} ${y}) scale(${scale})`} onClick={() => select(pin.code)}
        onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(pin.code); } }}>
        <title>{label}</title>
        <circle className={styles.hit} r="12" />
        {pin.clients > 0 && <path className={styles.clientPin} d="M0-7.8 7.8 0 0 7.8-7.8 0Z" />}
        {pin.signals > 0 && <><circle className={styles.halo} r="5.5" /><circle className={styles.signalPin} r="2.8" /></>}
      </g>;
    })}
  </svg>;
}
