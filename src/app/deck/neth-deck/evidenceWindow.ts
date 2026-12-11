import snapshot from "./october-market.json";

export const copperSeries = snapshot.signals.find(row => row.material === "cable")!;
export const firstCopper = copperSeries.history[0];
export const lastCopper = copperSeries.history[copperSeries.history.length - 1];
export const copperGrowth = lastCopper.value / firstCopper.value - 1;

// The original buyer brief compared matching horizons across its longer 59-observation window.
const source = new URL(copperSeries.url);
source.searchParams.set("sinceTimePeriod", "2021-12");
export const briefSource = source.href;
