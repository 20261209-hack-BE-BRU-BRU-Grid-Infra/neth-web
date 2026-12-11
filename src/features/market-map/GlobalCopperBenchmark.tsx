import { Icon } from "neth-web-ui-components";
import type { Locale } from "../preferences/locale";
import { mapCopy } from "./copy";
import styles from "./Map.module.css";

const edition = {
  published: "2026-12-02",
  pdf: "https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-December-2026.pdf#page=2",
  updates: "https://www.worldbank.org/en/research/commodity-markets",
  monthly: [{ month: "2026-11", value: 13109 }, { month: "2026-10", value: 14508 }],
} as const;

const labels = {
  en: { title: "LME Grade A copper", scope: "Global benchmark", source: "World Bank", published: "Published", unit: "Monthly average · nominal USD per metric tonne", updates: "Publisher updates", note: "This benchmark covers raw copper. A finished-cable quote also reflects manufacturing, freight and supplier terms." },
  es: { title: "Cobre de grado A de la LME", scope: "Referencia mundial", source: "Banco Mundial", published: "Publicado", unit: "Media mensual · USD nominales por tonelada métrica", updates: "Actualizaciones del editor", note: "Esta referencia corresponde al cobre como materia prima. Una oferta de cable terminado también refleja la fabricación, el transporte y las condiciones del proveedor." },
  de: { title: "LME-Kupfer der Güteklasse A", scope: "Weltweiter Referenzpreis", source: "Weltbank", published: "Veröffentlicht", unit: "Monatsdurchschnitt · nominale USD je Tonne", updates: "Neue Veröffentlichungen", note: "Der Referenzpreis gilt für den Rohstoff Kupfer. Ein Angebot für fertige Kabel berücksichtigt auch Fertigung, Fracht und Lieferbedingungen." },
  fr: { title: "Cuivre de grade A du LME", scope: "Référence mondiale", source: "Banque mondiale", published: "Publié le", unit: "Moyenne mensuelle · USD nominaux par tonne", updates: "Mises à jour de l’éditeur", note: "Cette référence porte sur le cuivre brut. Un devis de câble fini tient aussi compte de la fabrication, du transport et des conditions du fournisseur." },
  it: { title: "Rame LME di grado A", scope: "Riferimento mondiale", source: "Banca mondiale", published: "Pubblicato il", unit: "Media mensile · USD nominali per tonnellata", updates: "Aggiornamenti dell’editore", note: "Il riferimento riguarda il rame come materia prima. Un preventivo per cavi finiti comprende anche lavorazione, trasporto e condizioni del fornitore." },
} satisfies Record<Locale, Record<string, string>>;

export function GlobalCopperBenchmark({ locale }: { locale: Locale }) {
  const t = labels[locale];
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const number = new Intl.NumberFormat(locale);
  return <article className={styles.benchmark} data-global-benchmark="copper" aria-label={t.title}>
    <div className={styles.tags} role="group" data-map-tags="" aria-label={mapCopy[locale].tags}>
      <span>{t.scope}</span><span>{t.source}</span>
    </div>
    <h4>{t.title}</h4>
    <p className={styles.note}>{t.unit}</p>
    <dl>{edition.monthly.map(row => <div key={row.month}>
      <dt><time dateTime={row.month}>{month.format(new Date(row.month + "-01"))}</time></dt>
      <dd><data value={row.value}>{number.format(row.value)}</data></dd>
    </div>)}</dl>
    <p className={styles.note} data-map-note="">{t.note}</p>
    <p className={styles.period}>{t.published} <time dateTime={edition.published}>{date.format(new Date(edition.published))}</time></p>
    <footer>
      <a href={edition.pdf} target="_blank" rel="noopener noreferrer">{t.source} · Pink Sheet (PDF)<Icon name="arrow-up-right" size={13}/></a>
      <a href={edition.updates} target="_blank" rel="noopener noreferrer">{t.updates}<Icon name="arrow-up-right" size={13}/></a>
    </footer>
  </article>;
}
