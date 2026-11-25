import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Hilfsfunktion der 21st.dev-Komponenten: fügt Klassen zusammen
// und löst Widersprüche auf (bei "p-2 p-4" gewinnt die letzte).
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
