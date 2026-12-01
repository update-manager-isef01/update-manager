import type { Eintrag } from "./typen";

// Arten, zu denen „beim“ passt (der Router, das Handy, ...), so geschrieben, wie sie in der Überschrift stehen.
const ARTEN_MIT_BEIM = [
    "Router",
    "Handy",
    "Tablet",
    "Computer",
    "Laptop",
    "Fernseher",
    "Drucker",
    "Smart-Home-Gerät",
    "Betriebssystem",
    "Browser",
    "Programm",
];

// Überschrift über den Schritten, z. B. "So geht’s beim Router".
// Bei anderen Arten ("Spielkonsole", "App" oder selbst geschrieben) wäre "beim" oft falsch,
// deshalb steht dort nur "So geht’s".
// Verglichen wird ohne Groß und Klein: Wer "router" tippt, liest trotzdem "beim Router".
export function schritteTitel(eintrag: Eintrag) {
    const typ = eintrag.typ.trim().toLowerCase();
    const art = ARTEN_MIT_BEIM.find((name) => name.toLowerCase() === typ);
    if (art) {
        return `So geht’s beim ${art}`;
    }
    return "So geht’s";
}

// "Was heißt das für mich?" Zwei einfache Sätze zu einer Warnung.
// name: nur für E-Mails, dort steht der bereinigte Name aus mailName().
export function erklaerung(eintrag: Eintrag, name: string = `${eintrag.hersteller} ${eintrag.modell}`) {
    return (
        // MS 1 (F7): Der Abgleich kennt nur Hersteller und Namen, nicht die Version. Deshalb
        // „möglicherweise betroffen“ und ein Satz, wie man selbst prüft.
        `Das BSI (Bundesamt für Sicherheit in der Informationstechnik) hat eine Sicherheitslücke in ${name} gemeldet. Dein Gerät oder Programm ist möglicherweise betroffen. ` +
        `So prüfst du es: Vergleiche deine Version mit den Versionen in der Meldung des BSI. ` +
        `Im Zweifel installiere das neueste Update, dann ist die Lücke geschlossen.`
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

    // Eine App auf dem Handy oder Tablet hat kein Menü „Hilfe“. Sie wird im Store aktualisiert.
    // \bapp\b: nur das ganze Wort „App“, nicht etwa „Apparat“.
    if (/\bapp\b/.test(typ)) {
        return [
            "Öffne den App Store (iPhone, iPad) oder den Play Store (Android).",
            "Suche die App und tippe auf „Aktualisieren“.",
            "Steht dort „Öffnen“, ist die App schon auf dem neuesten Stand.",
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

    // Programme. Auch ein „Browser“ oder „Programm“, das versehentlich als Gerät eingetragen ist.
    if (eintrag.art === "anwendung" || typ.includes("browser") || typ.includes("programm")) {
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
