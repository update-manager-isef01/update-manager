import type { Eintrag } from "./typen";

// Arten, zu denen „beim“ passt (der Router, das Handy, ...). Kleingeschrieben zum Vergleichen.
const ARTEN_MIT_BEIM = [
    "router",
    "handy",
    "tablet",
    "computer",
    "laptop",
    "fernseher",
    "drucker",
    "smart-home-gerät",
    "betriebssystem",
    "browser",
    "programm",
];

// Überschrift über den Schritten, z. B. "So geht’s beim Router".
// Bei anderen Arten ("Spielkonsole", "App" oder selbst geschrieben) wäre "beim" oft falsch,
// deshalb steht dort nur "So geht’s".
export function schritteTitel(eintrag: Eintrag) {
    const typ = eintrag.typ.trim();
    if (ARTEN_MIT_BEIM.includes(typ.toLowerCase())) {
        return `So geht’s beim ${typ}`;
    }
    return "So geht’s";
}

// "Was heißt das für mich?" Zwei einfache Sätze zu einer Warnung.
export function erklaerung(eintrag: Eintrag) {
    const name = `${eintrag.hersteller} ${eintrag.modell}`;
    return (
        `Für ${name} wurde eine Sicherheitslücke gemeldet. ` +
        `Installiere das neueste Update, dann ist die Lücke geschlossen.`
    );
}

// Konkrete Schritte, passend zum Typ. Bewusst ohne Fachbegriffe.
export function schritte(eintrag: Eintrag) {
    const typ = eintrag.typ.toLowerCase();

    if (typ.includes("router")) {
        return [
            "Öffne die Oberfläche deines Routers im Browser (bei der FRITZ!Box: fritz.box).",
            "Suche den Punkt „Update“ oder „Firmware“.",
            "Klicke auf „Neues Update suchen“ und folge den Anweisungen.",
        ];
    }

    if (typ.includes("handy") || typ.includes("smartphone") || typ.includes("tablet")) {
        return [
            "Öffne die Einstellungen.",
            "Tippe auf „Software-Update“ oder „System“.",
            "Tippe auf „Herunterladen und installieren“.",
        ];
    }

    if (typ.includes("computer") || typ.includes("laptop") || typ.includes("betriebssystem")) {
        return [
            "Öffne die Einstellungen deines Computers.",
            "Gehe zu „Update“ (Windows: „Windows Update“, Mac: „Softwareupdate“).",
            "Installiere alle angebotenen Updates und starte neu.",
        ];
    }

    if (typ.includes("fernseher") || typ.includes("tv")) {
        return [
            "Öffne mit der Fernbedienung die Einstellungen.",
            "Suche den Punkt „Software-Update“ oder „Support“.",
            "Wähle „Jetzt aktualisieren“.",
        ];
    }

    if (eintrag.art === "anwendung") {
        return [
            "Öffne das Programm.",
            "Suche im Menü den Punkt „Hilfe“ oder „Über“ und dort „Nach Updates suchen“.",
            "Installiere das Update und starte das Programm neu.",
        ];
    }

    return [
        "Schau in den Einstellungen des Geräts nach dem Punkt „Update“.",
        "Installiere das neueste Update.",
        "Wenn du nichts findest: Suche auf der Seite des Herstellers nach deinem Modell.",
    ];
}
