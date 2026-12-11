import { geoDistance, geoGraticule, geoOrthographic, geoPath } from "d3-geo";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { IconButton } from "neth-web-ui-components";
import type { Locale } from "../preferences/locale";
import { mapCopy } from "./copy";
import { countryGeometry, globeCoordinates } from "./globeGeometry";
import type { MarketPin } from "./MapPlot";
import type { WorldCountry } from "./world-geography";
import styles from "./Globe.module.css";

type Point = [number, number];
type Props = {
  countries: readonly WorldCountry[]; pins: readonly MarketPin[]; selected: string;
  focused: boolean; locale: Locale; select: (country: string) => void; openActivity: () => void;
};

const DEFAULT_CENTER: Point = [12, 36];
const CENTER: Point = [292, 182];
const RADIUS = 158;
const GRATICULE = geoGraticule().step([20, 20])();
const controls = {
  en: { turn: ["Rotate west", "Rotate east", "Rotate north", "Rotate south"], activity: "Open world activity", latitude: "Lat", longitude: "Lon" },
  es: { turn: ["Girar al oeste", "Girar al este", "Girar al norte", "Girar al sur"], activity: "Abrir actividad mundial", latitude: "Lat", longitude: "Lon" },
  de: { turn: ["Nach Westen drehen", "Nach Osten drehen", "Nach Norden drehen", "Nach Süden drehen"], activity: "Weltweite Aktivität öffnen", latitude: "Breite", longitude: "Länge" },
  fr: { turn: ["Pivoter vers l’ouest", "Pivoter vers l’est", "Pivoter vers le nord", "Pivoter vers le sud"], activity: "Ouvrir l’activité mondiale", latitude: "Lat", longitude: "Long" },
  it: { turn: ["Ruota verso ovest", "Ruota verso est", "Ruota verso nord", "Ruota verso sud"], activity: "Apri attività mondiale", latitude: "Lat", longitude: "Lon" },
} as const;
const turns = [
  { icon: "arrow-left", lon: -40, lat: 0 }, { icon: "arrow-right", lon: 40, lat: 0 },
  { icon: "arrow-up", lon: 0, lat: 25 }, { icon: "arrow-down", lon: 0, lat: -25 },
] as const;

function turn([lon, lat]: Point, dx: number, dy: number): Point {
  return [((lon + dx + 180) % 360 + 360) % 360 - 180, Math.min(90, Math.max(-90, lat + dy))];
}

function activate(event: KeyboardEvent<SVGElement>, action: () => void) {
  if (event.key === "Enter" || event.key === " ") { event.preventDefault(); action(); }
}

function Globe({ countries, pins, selected, focused, locale, select, openActivity }: Props) {
  const c = mapCopy[locale], labels = controls[locale];
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const degrees = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 1, signDisplay: "exceptZero" }), [locale]);
  const index = useMemo(() => new Map(countries.map(country => [country.code, country])), [countries]);
  const names = useMemo(() => {
    const regions = new Intl.DisplayNames(locale, { type: "region" });
    return new Map(countries.map(({ code, name }) => [code, /^[A-Z]{2}$/.test(code) ? regions.of(code) ?? name : name]));
  }, [countries, locale]);
  const selectedCountry = index.get(selected);
  const [center, setCenter] = useState<Point>(() => focused && selectedCountry ? globeCoordinates(selectedCountry.anchor) : DEFAULT_CENTER);
  const projection = useMemo(() => geoOrthographic().rotate([-center[0], -center[1]])
    .translate(CENTER).scale(RADIUS).precision(.45), [center]);
  const { land, grid } = useMemo(() => {
    const path = geoPath(projection);
    return { land: countries.flatMap(country => {
      const d = path(countryGeometry(country));
      return d ? [{ country, d }] : [];
    }), grid: path(GRATICULE) ?? "" };
  }, [countries, projection]);

  const drag = useRef<{ id: number; x: number; y: number; start: Point; moved: boolean } | null>(null);
  const frame = useRef<number | undefined>(undefined);
  const suppressClick = useRef(false);
  useEffect(() => () => { if (frame.current !== undefined) cancelAnimationFrame(frame.current); }, []);
  function start(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: center, moved: false };
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    const active = drag.current;
    if (active?.id !== event.pointerId) return;
    const dx = event.clientX - active.x, dy = event.clientY - active.y;
    if (!active.moved && Math.hypot(dx, dy) < 5) return;
    active.moved = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const scale = 230 / event.currentTarget.getBoundingClientRect().width;
    const next = turn(active.start, -dx * scale, dy * scale);
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { setCenter(next); frame.current = undefined; });
  }
  function stop(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id !== event.pointerId) return;
    suppressClick.current = drag.current.moved;
    drag.current = null;
  }
  function pointFor(country: WorldCountry) {
    const position = globeCoordinates(country.anchor);
    return geoDistance(center, position) < Math.PI / 2 ? projection(position) : null;
  }
  const labelPoint = selectedCountry && pointFor(selectedCountry);
  function openBackground(event: MouseEvent<HTMLDivElement | SVGSVGElement>) {
    if (event.target === event.currentTarget) openActivity();
  }

  return <div className={styles.viewport} onClick={openBackground}>
    <svg viewBox="0 0 600 364" className={styles.scene} role="group" aria-label={c.shape} data-map-view={focused ? selected : "world"}
      onClick={openBackground}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
      onPointerLeave={event => { if (!drag.current?.moved) stop(event); }}
      onClickCapture={event => { if (suppressClick.current && event.detail > 0) { event.stopPropagation(); suppressClick.current = false; } }}>
      <defs>
        <radialGradient id={id+"-ocean"} cx="28%" cy="20%" r="86%">
          <stop stopColor="#2c4446"/><stop offset=".55" stopColor="#17282c"/><stop offset="1" stopColor="#071316"/>
        </radialGradient>
        <radialGradient id={id+"-rim"}>
          <stop offset=".83" stopColor="#6bc3d3" stopOpacity="0"/><stop offset=".97" stopColor="#6bc3d3" stopOpacity=".12"/>
          <stop offset="1" stopColor="#a2e3ef" stopOpacity=".55"/>
        </radialGradient>
        <radialGradient id={id+"-light"} cx="30%" cy="24%" r="79%">
          <stop stopColor="#d4e7e5" stopOpacity=".13"/><stop offset=".52" stopColor="#a2c6c9" stopOpacity="0"/>
          <stop offset="1" stopColor="#010609" stopOpacity=".56"/>
        </radialGradient>
      </defs>
      <rect className={styles.oceanTarget} width="600" height="364" role="button" tabIndex={0}
        aria-label={labels.activity} data-map-world-activity="" onClick={openActivity} onKeyDown={event => activate(event, openActivity)} />
      <g pointerEvents="none" aria-hidden="true">
        <circle className={styles.orbit} cx={CENTER[0]} cy={CENTER[1]} r={RADIUS+7}/>
        <circle className={styles.sphere} cx={CENTER[0]} cy={CENTER[1]} r={RADIUS} fill={`url(#${id}-ocean)`}/>
      </g>
      <g fillRule="evenodd">{land.map(({ country, d }) => {
        const selectable = /^[A-Z]{2}$/.test(country.code);
        return <path key={country.code} className={styles.land} d={d} vectorEffect="non-scaling-stroke"
          data-map-land={country.code} data-selected={selected === country.code} role={selectable ? "button" : undefined}
          tabIndex={selectable ? -1 : undefined} aria-label={selectable ? names.get(country.code) : undefined}
          onClick={() => selectable ? select(country.code) : openActivity()}
          onKeyDown={event => activate(event, () => selectable ? select(country.code) : openActivity())}>
          <title>{names.get(country.code)}</title>
        </path>;
      })}</g>
      <g pointerEvents="none" aria-hidden="true">
        <path className={styles.grid} d={grid} fill="none" vectorEffect="non-scaling-stroke" />
        <circle cx={CENTER[0]} cy={CENTER[1]} r={RADIUS} fill={`url(#${id}-light)`}/>
        <circle cx={CENTER[0]} cy={CENTER[1]} r={RADIUS} fill={`url(#${id}-rim)`}/>
      </g>
      {pins.map(pin => {
        const country = index.get(pin.code), point = country && pointFor(country);
        if (!point) return null;
        const label = `${names.get(pin.code)} · ${c.signal}: ${pin.signals} · ${c.clients}: ${pin.clients}`;
        return <g key={pin.code} className={styles.pin} transform={`translate(${point.join(" ")})`}
          data-map-country={pin.code} data-client-count={pin.clients} data-signal-count={pin.signals}
          role="button" tabIndex={0} aria-label={label} aria-pressed={selected === pin.code}
          onClick={() => select(pin.code)} onKeyDown={event => activate(event, () => select(pin.code))}>
          <title>{label}</title><circle r="6" className={styles.hit}/>
          {pin.clients > 0 && <path d="M0-5.5 5.5 0 0 5.5-5.5 0Z" className={styles.client}/>}
          {pin.signals > 0 && <circle r="2.8" className={styles.signal}/>}
        </g>;
      })}
      {focused && labelPoint && <g aria-hidden="true" pointerEvents="none" transform={`translate(${labelPoint.join(" ")})`}>
        <circle r="5" className={styles.selectedPoint}/><path d="M5 0 17-14h9" className={styles.leader}/>
        <foreignObject x={25} y={-28} width={170} height={50}>
          <span className={styles.callout}>{names.get(selected)}</span>
        </foreignObject>
      </g>}
    </svg>
    <dl className={styles.coordinates}>
      <dt>{labels.latitude}</dt><dd>{degrees.format(center[1])}°</dd>
      <dt>{labels.longitude}</dt><dd>{degrees.format(center[0])}°</dd>
    </dl>
    <div className={styles.controls}>
      {turns.map(({ icon, lon, lat }, i) => <IconButton key={icon} icon={icon} label={labels.turn[i]} placement="top"
        className={styles.turn} onClick={() => setCenter(current => turn(current, lon, lat))}/>)}
    </div>
  </div>;
}

export function GlobePlot(props: Props) {
  return <Globe key={props.focused ? props.selected : "world"} {...props}/>;
}
