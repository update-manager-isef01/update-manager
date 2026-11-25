// Beispieldaten für die Vorschau: der Haushalt „Familie Berger“ aus dem Entwurf.
// So lässt sich das Design ohne Anmeldung prüfen. Gerechnet wird immer mit dem 15.11.2026.

import type { Eintrag, Mitglied, VerlaufZeile, Warnung } from "@/lib/typen";
import { berechneStand, type Kopf } from "@/lib/stand";

// Der feste Tag der Vorschau. Damit sind „fällig“ und „nächste Prüfung“ immer gleich.
export const STICHTAG = "2026-11-15";

export const haushaltName = "Familie Berger";
export const einladungscode = "3FA9C1D27B40";

// Angemeldet ist Anna. Sie verwaltet den Haushalt.
export const ichId = "u-anna";

export const mitglieder: Mitglied[] = [
    { user_id: "u-anna", role: "admin", anzeigename: "Anna" },
    { user_id: "u-jonas", role: "member", anzeigename: "Jonas" },
    { user_id: "u-helga", role: "member", anzeigename: "Helga" },
];

// ---------------------------------------------------------------------------
// Die sechs Einträge, sortiert nach Hersteller wie in holeStand()
// ---------------------------------------------------------------------------

// Noch nie geprüft: Prüfung fällig. Ihre Detailseite ist die Vorschau „Gerät“.
export const fritzbox: Eintrag = {
    id: "e-fritzbox",
    household_id: "h-berger",
    art: "geraet",
    typ: "Router",
    hersteller: "AVM",
    modell: "FRITZ!Box 7590",
    version: "8.02",
    auto_update: false,
    pruef_intervall_tage: 30,
    zuletzt_geprueft_am: null,
    erinnert_am: null,
    zustaendig: "u-anna",
};

// Zuletzt vor mehr als 90 Tagen geprüft: Prüfung fällig.
const drucker: Eintrag = {
    id: "e-drucker",
    household_id: "h-berger",
    art: "geraet",
    typ: "Drucker",
    hersteller: "HP",
    modell: "DeskJet 2720",
    version: "",
    auto_update: false,
    pruef_intervall_tage: 90,
    zuletzt_geprueft_am: "2026-08-02",
    erinnert_am: null,
    zustaendig: null,
};

// Aktuell. Nächste Prüfung am 27.11.2026.
const windows: Eintrag = {
    id: "e-windows",
    household_id: "h-berger",
    art: "anwendung",
    typ: "Betriebssystem",
    hersteller: "Microsoft",
    modell: "Windows 11",
    version: "24H2",
    auto_update: false,
    pruef_intervall_tage: 30,
    zuletzt_geprueft_am: "2026-10-28",
    erinnert_am: null,
    zustaendig: null,
};

// Hat eine Warnung des BSI (siehe unten).
const firefox: Eintrag = {
    id: "e-firefox",
    household_id: "h-berger",
    art: "anwendung",
    typ: "Browser",
    hersteller: "Mozilla",
    modell: "Firefox",
    version: "132.0",
    auto_update: false,
    pruef_intervall_tage: 90,
    zuletzt_geprueft_am: "2026-10-12",
    erinnert_am: null,
    zustaendig: null,
};

// Aktuell, aktualisiert sich von selbst.
const handy: Eintrag = {
    id: "e-handy",
    household_id: "h-berger",
    art: "geraet",
    typ: "Handy",
    hersteller: "Samsung",
    modell: "Galaxy S23",
    version: "Android 14",
    auto_update: true,
    pruef_intervall_tage: 30,
    zuletzt_geprueft_am: "2026-11-01",
    erinnert_am: null,
    zustaendig: "u-jonas",
};

// Hat eine Rückfrage (siehe unten).
const fernseher: Eintrag = {
    id: "e-fernseher",
    household_id: "h-berger",
    art: "geraet",
    typ: "Fernseher",
    hersteller: "Samsung",
    modell: "Smart TV",
    version: "",
    auto_update: false,
    pruef_intervall_tage: 90,
    zuletzt_geprueft_am: "2026-11-03",
    erinnert_am: null,
    zustaendig: null,
};

const eintraege: Eintrag[] = [fritzbox, drucker, windows, firefox, handy, fernseher];

// ---------------------------------------------------------------------------
// Offene Warnungen, die neueste zuerst (wie in holeStand())
// ---------------------------------------------------------------------------

// Die Warnungen sehen aus wie im Bürger-CERT-Feed des BSI: Kennung „WID-TW-…“, Titel ohne Marken
// und kein Risiko (der Feed nennt keins).

// Sicherer Treffer: eine Warnung. Diese Meldung gibt es wirklich (Feed vom 25.11.2026).
const warnungFirefox: Warnung = {
    id: "w-firefox",
    household_id: "h-berger",
    eintrag_id: "e-firefox",
    meldung_id: "WID-TW-2026-0380",
    titel: "Mozilla Firefox, Firefox ESR und Thunderbird: Mehrere Schwachstellen",
    link: "https://wid.cert-bund.de/portal/wid/buergercert/details?uuid=45337592-a9cc-4622-9824-2b8d981c0b60",
    risiko: "",
    sicher: true,
    status: "offen",
};

// Unsicherer Treffer: eine Rückfrage. Das Modell „Smart TV“ steht im Titel, der Hersteller nicht.
// Diese Meldung ist erfunden, der Link führt deshalb nur zur Übersicht des BSI.
const rueckfrageFernseher: Warnung = {
    id: "w-fernseher",
    household_id: "h-berger",
    eintrag_id: "e-fernseher",
    meldung_id: "WID-TW-2026-0352",
    titel: "Smart TV verschiedener Hersteller: Schwachstelle ermöglicht Codeausführung",
    link: "https://wid.cert-bund.de/portal/wid/buergercert/details",
    risiko: "",
    sicher: false,
    status: "offen",
};

const warnungen: Warnung[] = [warnungFirefox, rueckfrageFernseher];

// ---------------------------------------------------------------------------
// Fertige Zustände für die Vorschau-Seiten
// ---------------------------------------------------------------------------

// Übersicht mit offenen Punkten: Firefox-Warnung, Rückfrage zum Fernseher,
// zwei fällige Prüfungen (FRITZ!Box und Drucker). 2 von 6 sind aktuell.
export const standOffen = berechneStand(eintraege, warnungen, STICHTAG);

// Alles aktuell: keine Warnungen, FRITZ!Box und Drucker sind frisch geprüft.
// Als Nächstes ist Windows 11 dran, am 27.11.2026.
export const standAllesGut = berechneStand(
    [
        { ...fritzbox, zuletzt_geprueft_am: "2026-11-14" },
        { ...drucker, zuletzt_geprueft_am: "2026-11-10" },
        windows,
        firefox,
        handy,
        fernseher,
    ],
    [],
    STICHTAG
);

// Leerer Haushalt: noch nichts eingetragen.
export const standLeer = berechneStand([], [], STICHTAG);

// Der Kopf der Seiten: „Anna · Familie Berger“ und die Leuchte der Wortmarke.
export const kopfOffen: Kopf = {
    name: "Anna",
    haushalt: haushaltName,
    stufe: standOffen.haushaltStufe,
};

export const kopfAllesGut: Kopf = {
    name: "Anna",
    haushalt: haushaltName,
    stufe: standAllesGut.haushaltStufe,
};

export const kopfLeer: Kopf = {
    name: "Anna",
    haushalt: haushaltName,
    stufe: standLeer.haushaltStufe,
};

// ---------------------------------------------------------------------------
// Verlauf der FRITZ!Box, so wie die Detailseite ihn aus update_verlauf lädt
// ---------------------------------------------------------------------------

// Die neueste Zeile zuerst.
export const verlauf: VerlaufZeile[] = [
    {
        id: "v-fritzbox-1",
        datum: "2026-10-15T09:30:00+00:00",
        alte_version: "7.57",
        neue_version: "8.02",
        notiz: "Version geändert",
    },
];
