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

// F13: Sicherheitstipps je Gerätetyp. Feste Texte, die immer gelten, auch ohne Warnung.
// titel: Überschrift des Abschnitts, z. B. „Sicherheitstipps für Router“.
export type Sicherheitstipps = { titel: string; tipps: string[] };

// Die Reihenfolge der Prüfungen ist dieselbe wie bei schritte(): erst Router, dann App, dann Handy und so weiter.
export function sicherheitstipps(eintrag: Eintrag): Sicherheitstipps {
    const typ = eintrag.typ.toLowerCase();

    if (typ.includes("router")) {
        return {
            titel: "Sicherheitstipps für Router",
            tipps: [
                "Ändere das Standardpasswort des Routers. Nimm ein eigenes, langes Passwort.",
                "Gib auch dem WLAN ein eigenes, langes Passwort.",
                "Richte für Besuch ein Gast-WLAN ein. So kommen fremde Geräte nicht an deine eigenen.",
            ],
        };
    }

    if (/\bapp\b/.test(typ)) {
        return {
            titel: "Sicherheitstipps für Apps",
            tipps: [
                "Lade Apps nur aus dem App Store (iPhone, iPad) oder dem Play Store (Android).",
                "Erlaube einer App nur, was sie wirklich braucht, zum Beispiel Kamera oder Standort.",
                "Lösche Apps, die du nicht mehr nutzt.",
            ],
        };
    }

    if (typ.includes("handy") || typ.includes("smartphone") || typ.includes("tablet")) {
        return {
            titel: "Sicherheitstipps für Handys und Tablets",
            tipps: [
                "Sperre den Bildschirm mit einer PIN, dem Fingerabdruck oder dem Gesicht.",
                "Lade Apps nur aus dem App Store oder dem Play Store.",
                "Schalte die automatischen Updates für das System und die Apps ein.",
            ],
        };
    }

    if (typ.includes("computer") || typ.includes("laptop")) {
        return {
            titel: "Sicherheitstipps für Computer und Laptops",
            tipps: [
                "Melde dich mit einem Passwort oder einer PIN an und sperre den Bildschirm, wenn du weggehst.",
                "Lade Programme nur von der Seite des Herstellers oder aus dem offiziellen Store.",
                "Sichere wichtige Dateien regelmäßig, zum Beispiel auf einer externen Festplatte.",
            ],
        };
    }

    if (typ.includes("betriebssystem")) {
        return {
            titel: "Sicherheitstipps für Betriebssysteme",
            tipps: [
                "Schalte die automatischen Updates ein.",
                "Starte den Computer regelmäßig neu. Viele Updates sind erst danach fertig installiert.",
                "Lass den eingebauten Virenschutz und die Firewall eingeschaltet.",
            ],
        };
    }

    if (typ.includes("fernseher") || typ.includes("tv")) {
        return {
            titel: "Sicherheitstipps für Fernseher",
            tipps: [
                "Schalte in den Einstellungen die automatischen Updates ein.",
                "Installiere nur Apps aus dem Store des Fernsehers.",
                "Schalte Kamera und Mikrofon aus, wenn du sie nicht brauchst.",
            ],
        };
    }

    if (typ.includes("drucker")) {
        return {
            titel: "Sicherheitstipps für Drucker",
            tipps: [
                "Ändere das Standardpasswort, wenn der Drucker eine eigene Oberfläche im Browser hat.",
                "Schalte Funktionen aus, die du nicht nutzt, zum Beispiel das Drucken über das Internet.",
                "Setze den Drucker auf die Werkseinstellungen zurück, bevor du ihn weitergibst oder entsorgst.",
            ],
        };
    }

    if (typ.includes("smart-home") || typ.includes("smart home") || typ.includes("smarthome")) {
        return {
            titel: "Sicherheitstipps für Smart-Home-Geräte",
            tipps: [
                "Ändere das Standardpasswort des Geräts.",
                "Verbinde das Gerät mit dem Gast-WLAN, wenn dein Router eins anbietet.",
                "Schalte den Zugriff von unterwegs aus, wenn du ihn nicht brauchst.",
            ],
        };
    }

    if (typ.includes("browser")) {
        return {
            titel: "Sicherheitstipps für Browser",
            tipps: [
                "Starte den Browser regelmäßig neu. Viele Updates gelten erst nach dem Neustart.",
                "Installiere nur Erweiterungen, die du wirklich brauchst, und nur aus dem Store des Browsers.",
                "Lade Dateien nur von Seiten herunter, denen du vertraust.",
            ],
        };
    }

    // Alle anderen Programme. Auch ein „Programm“, das versehentlich als Gerät eingetragen ist.
    if (eintrag.art === "anwendung" || typ.includes("programm")) {
        return {
            titel: "Sicherheitstipps für Programme",
            tipps: [
                "Lade Programme nur von der Seite des Herstellers oder aus dem offiziellen Store.",
                "Schalte die automatischen Updates ein, wenn das Programm sie anbietet.",
                "Entferne Programme, die du nicht mehr nutzt.",
            ],
        };
    }

    // Alle anderen Geräte, zum Beispiel Spielkonsole oder Kamera.
    return {
        titel: "Sicherheitstipps für Geräte",
        tipps: [
            "Ändere Standardpasswörter, die ab Werk eingestellt sind.",
            "Schalte die automatischen Updates ein, wenn das Gerät sie anbietet.",
            "Schalte Funktionen aus, die du nicht nutzt.",
        ],
    };
}
