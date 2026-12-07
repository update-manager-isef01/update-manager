// Die Formen der Daten, wie sie in der Datenbank stehen.

export type Eintrag = {
    id: string;
    household_id: string;
    art: "geraet" | "anwendung";
    typ: string;
    hersteller: string;
    modell: string;
    version: string;
    auto_update: boolean;
    pruef_intervall_tage: number;
    zuletzt_geprueft_am: string | null;
    erinnert_am: string | null;
    zustaendig: string | null;
    geraet_id?: string | null; // F5: Programm läuft auf diesem Gerät (Eintrag mit art „geraet“)
};

export type Warnung = {
    id: string;
    household_id: string;
    eintrag_id: string;
    meldung_id: string;
    titel: string;
    link: string;
    risiko: string;
    sicher: boolean; // immer true: Jeder Treffer ist eine Warnung (F7). Die Spalte bleibt in der Datenbank.
    status: "offen" | "betrifft_nicht" | "erledigt";
};

// Eine Meldung aus dem BSI-Feed.
export type Meldung = {
    id: string;
    titel: string;
    link: string;
    risiko: string; // im Bürger-CERT-Feed leer, der Feed nennt keine Risikostufe
    datum: string; // veröffentlicht am, als ISO-Zeitpunkt; leer, wenn unbekannt
};

export type Mitglied = {
    user_id: string;
    role: "admin" | "member";
    anzeigename: string;
};

// Eine Zeile aus update_verlauf, so wie die Seite eines Eintrags sie lädt.
export type VerlaufZeile = {
    id: string;
    datum: string; // Zeitpunkt, z. B. „2026-10-15T09:30:00+00:00“
    alte_version: string;
    neue_version: string;
    notiz: string; // z. B. „Version geändert“
};

// Der Zustand eines Eintrags, so wie ihn die Leuchte zeigt (F7: Grün, Gelb, Rot):
// gut = nichts offen, faellig = Prüfung fällig, warnung = Sicherheitswarnung.
export type Stufe = "gut" | "faellig" | "warnung";
