import { MonthlyTrend } from "neth-web-ui-chat";
import { geographyCopy } from "../geography/copy";
import { historyCopy } from "../geography/historyCopy";
import { marketName } from "../geography/markets";
import { marketCopy } from "../market/copy";
import type { Locale } from "../preferences/locale";
import type { StoredHistory } from "./storedHistory";
import styles from "./Briefs.module.css";

export function StoredTrend({ history, locale }: { history: StoredHistory; locale: Locale }) {
  const market = marketCopy[locale];
  const title = `${marketName(history.country, locale)} · ${geographyCopy[locale][history.sector]}`;
  return <div className={styles.storedTrend} data-source-history="eurostat-monthly">
    <MonthlyTrend locale={locale} points={history.rows.map(row => ({ date: row.month + "-01", value: row.value }))}
      labels={{ title, table: historyCopy[locale].table, month: market.referenceMonth, index: market.indexUnit }} />
  </div>;
}
