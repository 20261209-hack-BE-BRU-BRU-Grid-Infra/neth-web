"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const Country = createContext<string | undefined>(undefined);
const SelectCountry = createContext<((country: string) => void) | undefined>(undefined);

// The named conversation owns this state. Leaving that room discards its selection.
export function MarketCountryProvider({ children }: { children: ReactNode }) {
  const [country, setCountry] = useState<string>();
  return <SelectCountry.Provider value={setCountry}>
    <Country.Provider value={country}>{children}</Country.Provider>
  </SelectCountry.Provider>;
}

export function useSelectedMarketCountry() {
  return useContext(Country);
}

export function useSetMarketCountry() {
  return useContext(SelectCountry);
}
