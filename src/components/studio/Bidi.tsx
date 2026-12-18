import { splitTechnical } from "@/lib/studio/bidi";

/** Translated text with every technical designation isolated left-to-right. */
export function Bidi({ text }: { text: string }) {
  return (
    <>
      {splitTechnical(text).map((part, i) => (part.ltr ? <bdi key={i} dir="ltr">{part.text}</bdi> : part.text))}
    </>
  );
}
