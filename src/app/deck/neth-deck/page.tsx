import type { Metadata } from "next";
import { PitchDeck } from "./PitchDeck";

export const metadata: Metadata = { title: "Neth · Market intelligence" };

export default async function DeckPage({ searchParams }: { searchParams: Promise<{ print?: string }> }) {
  return <PitchDeck print={(await searchParams).print === "1"} />;
}
