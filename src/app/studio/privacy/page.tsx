import { LegacyToV2 } from "@/components/studio/LegacyToV2";
import { STUDIO_V2_ONLY } from "@/lib/studio/preview-mode";
import { PrivacyPage } from "@/components/studio/InfoPages";
import "../studio.css";

export default function PrivacyRoutePage() {
  if (STUDIO_V2_ONLY) return <LegacyToV2 locale="en" rest={["privacy"]} />;
  return <PrivacyPage locale="en" />;
}
