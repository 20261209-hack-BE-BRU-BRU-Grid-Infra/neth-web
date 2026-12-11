"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button, Icon } from "neth-web-ui-components";
import { marketName } from "../geography/markets";
import { isMarket, MARKETS } from "../geography/model";
import { usePreferences } from "../preferences/Preferences";
import { useWorkspaceScope } from "../scope/WorkspaceScope";
import { COPY } from "../shell/copy";
import { mapCopy } from "./copy";
import { MarketDetails } from "./MarketDetails";
import { MapPlot } from "./MapPlot";
import { countriesToFetch, countryClients, countrySignals } from "./mapModel";
import { resolveMarketCountry, useSelectedMarketCountry, useSetMarketCountry } from "./selectedCountry";
import { useMapFeeds } from "./useMapFeeds";
import { countryAtLocation, loadWorldGeography, type WorldCountry } from "./world-geography";
import styles from "./Map.module.css";

type MapProps = { initialCountry?: string; compact?: boolean; onCountryChange?: (country: string) => void };

function Atlas({ initialCountry = "EU", compact, onCountryChange }: MapProps) {
  const scope = useWorkspaceScope();
  const { locale } = usePreferences();
  const c = mapCopy[locale];
  const id = useId();
  const [view, setView] = useState(() => ({ country: initialCountry, focused: Boolean(compact && initialCountry !== "EU") }));
  const usesRoomHistory = Boolean(compact && onCountryChange);
  const selected = usesRoomHistory ? initialCountry : view.country;
  const focused = selected === view.country ? view.focused : selected !== "EU";
  const [all, setAll] = useState(false);
  const [countries, setCountries] = useState<WorldCountry[]>([]);
  const [mapError, setMapError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [location, setLocation] = useState<"locateWait" | "denied" | "unresolved">();
  const locationRequest = useRef(0);
  const lastInitialCountry = useRef(initialCountry);
  const setRoomCountry = useSetMarketCountry();
  const clients = useMemo(() => countryClients(scope.customers), [scope.customers]);
  const countryOptions = useMemo(() =>
    [...new Set([...MARKETS, ...clients.keys(), ...countries.map(row => row.code), selected])]
      .filter(code => /^[A-Z]{2}$/.test(code))
      .map(code => ({ code, name: marketName(code, locale) }))
      .sort((a, b) => a.name.localeCompare(b.name, locale)), [countries, clients, locale, selected]);
  const requested = countriesToFetch(selected, clients.keys(), all);
  const { feeds, refresh } = useMapFeeds(requested);
  const clientCountries = useMemo(() => new Set(clients.keys()), [clients]);
  const pins = [...new Set([...clients.keys(), ...Object.keys(feeds)])].map(code => ({
    code, clients: clients.get(code)?.length ?? 0, signals: countrySignals(feeds[code]?.data).length,
  })).filter(pin => pin.code !== "EU" && (pin.signals > 0 || pin.clients > 0));

  useEffect(() => {
    let active = true;
    setMapError(false);
    loadWorldGeography().then(rows => { if (active) setCountries(rows); })
      .catch(() => { if (active) setMapError(true); });
    return () => { active = false; locationRequest.current++; };
  }, [attempt]);

  useEffect(() => {
    if (lastInitialCountry.current !== initialCountry) {
      lastInitialCountry.current = initialCountry;
      locationRequest.current++;
      setLocation(undefined);
      if (!usesRoomHistory) setView({ country: initialCountry, focused: Boolean(compact && initialCountry !== "EU") });
    }
  }, [compact, initialCountry, usesRoomHistory]);

  useEffect(() => {
    if (compact && (isMarket(selected) || countries.some(row => row.code === selected))) setRoomCountry?.(selected);
  }, [compact, countries, selected, setRoomCountry]);

  function select(code: string) {
    locationRequest.current++;
    setLocation(undefined);
    setView({ country: code, focused: code !== "EU" });
    if (compact && (isMarket(code) || countries.some(row => row.code === code))) setRoomCountry?.(code);
    onCountryChange?.(code);
  }

  function locate() {
    if (!navigator.geolocation) { setLocation("unresolved"); return; }
    const generation = ++locationRequest.current;
    setLocation("locateWait");
    const fail = (reason: "unresolved" | "denied") => {
      if (locationRequest.current === generation) setLocation(reason);
    };
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const geography = await loadWorldGeography();
        if (generation !== locationRequest.current) return;
        const country = countryAtLocation(geography, coords.latitude, coords.longitude, coords.accuracy);
        if (country) select(country.code); else fail("unresolved");
      } catch { fail("unresolved"); }
    }, error => fail(error.code === 1 ? "denied" : "unresolved"),
    { enableHighAccuracy: false, maximumAge: 300_000, timeout: 12_000 });
  }

  const feed = feeds[selected];
  const pending = all && requested.some(code => !feeds[code]);
  return <section data-market-map="" className={styles.section} aria-labelledby={id}>
    <header className={styles.head}><h2 id={id}><Icon name="globe" size={22} />{c.title}</h2>
      <Button variant="secondary" type="button" onClick={locate} disabled={location === "locateWait"} data-map-locate="">
        <Icon name="globe" size={16} />{c.locate}</Button></header>
    {location && <p role="status" className={styles.notice}>{c[location]}</p>}
    <div className={styles.surface} data-compact={Boolean(compact)}>
      <div className={styles.frame}>
        <div className={styles.plotHeader}><span><i className={styles.legendSignal}/>{c.signal}</span>
          <span><i className={styles.legendClient}/>{c.footprint}</span>
          <button type="button" className={styles.world} disabled={!focused} onClick={() => {
            locationRequest.current++; setLocation(undefined); setView({ country: selected, focused: false });
          }}>{c.world}<Icon name="globe" size={14}/></button></div>
        {countries.length ? <MapPlot countries={countries} clients={clientCountries} locale={locale} pins={pins}
            selected={selected} focused={focused} select={select} />
          : <div className={styles.loadingPlot} role="status">{mapError ? <>
              {c.mapError} <button type="button" className={styles.textButton} onClick={() => setAttempt(value => value + 1)}>
                {COPY[locale].retry}</button></> : COPY[locale].loading}</div>}
        <div className={styles.mapFooter}><label><span>{c.select}</span><select name="map-country" value={selected}
          onChange={event => select(event.target.value)}>{countryOptions.map(({code, name}) =>
            <option key={code} value={code}>{name}</option>)}</select></label>
          <button type="button" className={styles.allButton} disabled={pending} onClick={() => { if (all) refresh(); setAll(true); }}>
            <Icon name="refresh" size={14} />{pending ? c.checking : c.all}</button></div>
        <small className={styles.credit}><a href="https://www.naturalearthdata.com/" rel="noopener noreferrer" target="_blank">Natural Earth · 1:50m</a></small>
      </div>
      <MarketDetails country={selected} customers={clients.get(selected) ?? []} data={feed?.data} problem={feed?.problem}
        locale={locale} href={scope.href("/workspace/markets", { country: selected })} refresh={refresh}/>
    </div>
  </section>;
}

export function MarketMap({ initialCountry, compact, onCountryChange }: MapProps) {
  const { snapshot, customer, project, error, refresh } = useWorkspaceScope();
  const { locale } = usePreferences();
  const roomCountry = useSelectedMarketCountry();
  const code = resolveMarketCountry(initialCountry, compact ? roomCountry : undefined, project?.body.country, customer?.country);
  if (!snapshot || !customer) return <section className={styles.section} aria-label={mapCopy[locale].title}>
    <p role={error ? "alert" : "status"}>{error ? COPY[locale].unavailable : COPY[locale].loading}</p>
    {error && <Button variant="secondary" onClick={() => void refresh()}>{COPY[locale].retry}</Button>}
  </section>;
  return <Atlas key={JSON.stringify([snapshot.actor, customer.id, project?.id])} initialCountry={code} compact={compact}
    onCountryChange={onCountryChange}/>;
}
