// DESIGN: Ein leerer Zustand, z. B. „Noch nichts eingetragen.“ (Empty von 21st.dev),
// linksbündig und ruhig: optional ein Titel, ein Satz und eine Aktion.
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

type LeerProps = {
    titel?: string;
    text: string;
    aktion?: React.ReactNode; // z. B. ein KnopfLink
};

export function Leer({ titel, text, aktion }: LeerProps) {
    // Die Kopie zentriert alles und hat viel Luft. Hier: links, wenig Abstand (auch ab 768 px, md:py-6).
    return (
        <Empty className="items-start gap-3 px-0 py-6 text-left md:py-6">
            <EmptyHeader className="max-w-none items-start text-left">
                {titel && <EmptyTitle className="font-display text-2xl font-semibold">{titel}</EmptyTitle>}
                <EmptyDescription className="text-base text-tinte-2">{text}</EmptyDescription>
            </EmptyHeader>
            {aktion && <EmptyContent className="max-w-none items-start">{aktion}</EmptyContent>}
        </Empty>
    );
}
