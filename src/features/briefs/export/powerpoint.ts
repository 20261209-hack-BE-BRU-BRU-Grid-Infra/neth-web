import PptxGenJS from "pptxgenjs";
import { geographyCopy } from "../../geography/copy";
import { marketName } from "../../geography/markets";
import { marketCopy } from "../../market/copy";
import type { Locale } from "../../preferences/locale";
import { briefCopy } from "../copy";
import { safeCitationUrl, type BriefSlide, type BriefSource } from "../evidence";

const sourceDate = { en: "Source date", es: "Fecha de la fuente", de: "Quellendatum", fr: "Date de la source", it: "Data della fonte" };
const presentationSources = { en: "Presentation sources", es: "Fuentes de la presentación", de: "Quellen der Präsentation",
  fr: "Sources de la présentation", it: "Fonti della presentazione" };
const palette = { paper: "F9FAF7", ink: "172521", secondary: "475D55", accent: "16604A" };

export function presentationFilename(title: string): string {
  const normalized = title.normalize("NFC").replace(/[\\/:*?"<>|\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/gu, " ")
    .replace(/\s+/gu, " ").trim().replace(/\.pptx$/iu, "").replace(/^[. ]+|[. ]+$/gu, "");
  // Common file systems allow 255 bytes per component, even for non-Latin names.
  const encoder = new TextEncoder();
  const characters: string[] = [];
  let bytes = 0;
  for (const character of normalized) {
    const size = encoder.encode(character).length;
    if (bytes + size > 245) break;
    characters.push(character);
    bytes += size;
  }
  const stem = characters.join("").replace(/[. ]+$/u, "") || "Neth";
  return (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/iu.test(stem) ? "_" : "") + stem + ".pptx";
}

function metadata(source: BriefSource, locale: Locale): string {
  const labels = marketCopy[locale];
  const country = source.country && marketName(source.country, locale);
  const scope = country && source.geo ? `${country} (${source.geo})` : country || source.geo;
  return [source.provider, scope,
    source.publishedAt && `${labels.publication} ${source.publishedAt}`,
    source.observedAt && `${labels.date} ${source.observedAt}`,
    source.referencePeriod && `${labels.referenceMonth} ${source.referencePeriod}`,
    source.sourceDate && `${sourceDate[locale]} ${source.sourceDate}`,
  ].filter(Boolean).join(" · ");
}

// Estimate the initial size for Office readers that only recalculate autofit after editing.
function fitSize(value: string, width: number, height: number, preferred: number, minimum: number) {
  const paragraphs = value.split(/\r\n|\r|\n/u);
  for (let size = preferred; size > minimum; size -= 1) {
    const columns = Math.max(1, Math.floor(width * 72 / (size * 0.59)));
    const lines = paragraphs.reduce((count, line) => count + Math.max(1, Math.ceil(line.length / columns)), 0);
    if (lines * size * 1.32 <= height * 72) return size;
  }
  return minimum;
}

export function buildPresentation(title: string, slides: BriefSlide[], locale: Locale, additionalSources: BriefSource[] = []): PptxGenJS {
  if (!slides.length) throw new Error("The presentation has no slides.");
  const deck = new PptxGenJS();
  deck.layout = "LAYOUT_WIDE";
  deck.author = "Neth";
  deck.title = title;
  deck.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
  const common: PptxGenJS.TextPropsOptions = { fontFace: "Arial", margin: 0, fit: "shrink", valign: "top", lang: locale, color: palette.ink };
  const x = 0.75;
  const width = 11.83;

  for (const [index, item] of slides.entries()) {
    const slide = deck.addSlide();
    slide.background = { color: palette.paper };
    const notes = [item.title, item.body];
    const references = item.sources.map(source => ({ title: source.title, info: metadata(source, locale), url: safeCitationUrl(source.url) }));
    const sourceHeight = references.length ? Math.min(3.3, 0.45 + 0.65 * references.length) : 0;
    const sourceY = 7.05 - sourceHeight;
    const titleHeight = 1.13;
    const bodyY = 2.18;
    const bodyHeight = sourceY - bodyY - 0.2;
    const findingWidth = item.history ? width * 0.44 : width;

    slide.addText(title, { ...common, objectName: "Presentation", x, y: 0.38, w: 10.5, h: 0.36,
      color: palette.accent, bold: true, fontSize: fitSize(title, 10.5, 0.36, 13, 9) });
    slide.addText(`${index + 1} / ${slides.length}`, { ...common, objectName: "Page", x: 11.45, y: 0.38, w: 1.13, h: 0.36,
      color: palette.secondary, align: "right", fontSize: 12 });
    slide.addText(item.title, { ...common, objectName: "Slide title", x, y: 0.92, w: width, h: titleHeight,
      bold: true, fontSize: fitSize(item.title, width, titleHeight, 35, 15) });
    if (item.body) slide.addText(item.body, { ...common, objectName: "Finding", x, y: bodyY, w: findingWidth, h: bodyHeight,
      fontSize: fitSize(item.body, findingWidth, bodyHeight, 23, 8) });
    if (item.history) {
      const { rows, country, sector } = item.history;
      const name = `${marketName(country, locale)} · ${geographyCopy[locale][sector]}`;
      const unit = marketCopy[locale].indexUnit;
      const chartOffset = item.body ? findingWidth + 0.35 : 0;
      // The categories are published observations. Columns never interpolate across missing months.
      slide.addChart(deck.ChartType.bar, [{
        name: `${name} · ${unit}`, labels: rows.map(row => row.month), values: rows.map(row => row.value),
      }], {
        objectName: "Monthly observations", altText: `${name} · ${unit} · ${rows[0].month} – ${rows[rows.length - 1].month}`,
        x: x + chartOffset, y: bodyY, w: width - chartOffset, h: bodyHeight,
        barDir: "col", barGrouping: "clustered", chartColors: [palette.accent],
        title: name, showTitle: true, titleFontSize: 13, titleColor: palette.ink, titleFontFace: "Arial",
        showValAxisTitle: true, valAxisTitle: unit, valAxisTitleFontSize: 10, valAxisMinVal: 0,
        catAxisLabelFrequency: String(Math.ceil(rows.length / 6)), catAxisLabelFontSize: 9, valAxisLabelFontSize: 9,
        catAxisLabelColor: palette.secondary, valAxisLabelColor: palette.secondary, showLegend: false,
      });
    }
    if (references.length) {
      slide.addText(briefCopy[locale].sources, { ...common, objectName: "Sources", x, y: sourceY, w: width, h: 0.27,
        fontSize: 13, bold: true, color: palette.accent });
      const runs: PptxGenJS.TextProps[] = [];
      const lines: string[] = [];
      for (const [i, source] of references.entries()) {
        const line = source.title + (source.info ? `   ${source.info}` : "");
        lines.push(line);
        notes.push([line, source.url].filter(Boolean).join("\n"));
        runs.push({ text: source.title, options: {
          bold: true, color: palette.accent,
          ...(source.url ? { hyperlink: { url: source.url } } : {}),
          breakLine: !source.info && i < references.length - 1,
        } });
        if (source.info) runs.push({ text: "   " + source.info, options: { breakLine: i < references.length - 1 } });
      }
      const height = sourceHeight - 0.33;
      slide.addText(runs, { ...common, objectName: "Source citations", x, y: sourceY + 0.33, w: width, h: height,
        fontSize: fitSize(lines.join("\n"), width, height, 13, 7), color: palette.secondary });
    }
    if (index === slides.length - 1 && additionalSources.length) {
      notes.push(presentationSources[locale]);
      for (const source of additionalSources) {
        notes.push([source.title, metadata(source, locale), safeCitationUrl(source.url)].filter(Boolean).join("\n"));
      }
    }
    slide.addNotes(notes.filter(Boolean).join("\n\n"));
  }
  return deck;
}

export async function downloadPresentation(title: string, slides: BriefSlide[], locale: Locale, additionalSources: BriefSource[] = []): Promise<void> {
  const deck = buildPresentation(title, slides, locale, additionalSources);
  await deck.writeFile({ fileName: presentationFilename(title), compression: true });
}
