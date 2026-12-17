import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { CreditsPage } from "@/components/studio/InfoPages";
import "../studio.css";

export default function CreditsRoutePage() {
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale="en" rest={["credits"]} />;
  return <CreditsPage locale="en" />;
}
