import type { Metadata } from "next";
import { PitchDeck } from "./PitchDeck";

export const metadata: Metadata = { title: "Neth · Market intelligence" };

export default function DeckPage() {
  return <PitchDeck />;
}
