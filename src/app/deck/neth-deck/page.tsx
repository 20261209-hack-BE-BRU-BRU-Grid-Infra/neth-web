import { PitchDeck } from "./PitchDeck";

export default async function DeckPage({ searchParams }: { searchParams: Promise<{ print?: string }> }) {
  return <PitchDeck print={(await searchParams).print === "1"} />;
}
