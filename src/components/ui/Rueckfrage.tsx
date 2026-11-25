// DESIGN: Eine Rückfrage auf eigener heller Fläche in Frage-Blau: „Betrifft dich das?“ mit Gerät,
// kurzer Erklärung und zwei gleich großen Knöpfen (Ja als Hauptknopf, Nein als Nebenknopf).
import { Anlage, type AnlageDaten } from "@/components/ui/Anlage";
import { Status } from "@/components/ui/Karte";

type RueckfrageProps = {
    symbol: React.ReactNode; // Piktogramm des Geräts (40 px), z. B. <EintragSymbol ... stufe="frage" />
    geraet: string; // z. B. „Samsung Smart TV“
    wort?: string; // „Gerät“ oder „Programm“, für den Satz „… ob sie zu deinem Gerät passt.“
    ja: React.ReactNode; // Formular mit Knopf „Ja, das betrifft mich“
    nein: React.ReactNode; // Formular mit Knopf „Nein, betrifft mich nicht“
    anlage?: AnlageDaten; // Link zur Meldung des BSI
};

export function Rueckfrage({ symbol, geraet, wort = "Gerät", ja, nein, anlage }: RueckfrageProps) {
    return (
        <div className="rounded-lg bg-frage-hell p-5 sm:p-6">
            <Status art="frage">Rückfrage</Status>
            <h3 className="mt-2 font-display text-2xl font-semibold leading-tight lg:text-[1.875rem]">
                Betrifft dich das?
            </h3>
            {/* min-w-0: Der Name darf schmaler werden als sein längstes Wort. So bricht ein sehr langer
                Name um, statt die Fläche (und am Handy die ganze Seite) breiter zu machen. */}
            <div className="mt-4 flex items-center gap-3">
                {symbol}
                <p className="min-w-0 font-display text-xl font-semibold leading-tight">{geraet}</p>
            </div>
            <p className="mt-3">
                {`Das BSI hat eine Lücke gemeldet. Die App ist nicht sicher, ob sie zu deinem ${wort} passt.`}
            </p>
            <p className="mt-2 text-sm text-tinte-2">
                Wenn du unsicher bist, wähle Ja. Dann zeigt dir die App die Schritte wie bei einer Warnung. Bei Nein
                blendet sie die Meldung aus.
            </p>

            {/* Mobil untereinander in voller Breite, ab 640 px nebeneinander.
                grid-cols-1: Die Spalte bleibt so breit wie die Fläche, ein langer Knopftext bricht um. */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ja}
                {nein}
            </div>

            {anlage && (
                <div className="mt-5">
                    <Anlage href={anlage.href} kennung={anlage.kennung} titel={anlage.titel} frage />
                </div>
            )}
        </div>
    );
}
