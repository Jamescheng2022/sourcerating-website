import type { ComponentType } from "react";
import {
  Briefcase,
  Building2,
  ClipboardCheck,
  Construction,
  Container,
  DraftingCompass,
  FlaskConical,
  Flame,
  HardHat,
  Layers,
  PlugZap,
  School,
  Truck,
  Waves,
  Zap,
} from "lucide-react";
import { resolveTenderIcon, type TenderIconKey, type TenderMeta, type TenderStatus } from "@/lib/tenders";

// Open-source Lucide line icons mapped by tender domain so list rows and detail headers
// stay scannable without displaying illustrative stock photos that could read as site photography.
const TENDER_ICON_COMPONENTS: Record<
  TenderIconKey,
  ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>
> = {
  "fire-rescue": Flame,
  "medical-lab": FlaskConical,
  "water-flood": Waves,
  "power-grid": Zap,
  "electrical-install": PlugZap,
  "port-logistics": Container,
  "structural-steel": Construction,
  "materials-road": Layers,
  "inspection-audit": ClipboardCheck,
  "architecture-design": DraftingCompass,
  "education-facility": School,
  "bridge-civil": HardHat,
  "building-construction": Building2,
  "equipment-vehicles": Truck,
  "consulting-procurement": Briefcase,
};

export function TenderCategoryIcon({
  tender,
  status,
  className,
}: {
  tender: Pick<TenderMeta, "category" | "title" | "status">;
  status?: TenderStatus;
  className?: string;
}) {
  const iconMeta = resolveTenderIcon(tender);
  const Icon = TENDER_ICON_COMPONENTS[iconMeta.key];
  const effectiveStatus = status ?? tender.status;
  return (
    <span
      className={className ? `ins-tender-icon ${className}` : "ins-tender-icon"}
      data-tender-icon={iconMeta.key}
      data-tender-tone={iconMeta.tone}
      data-tender-status={effectiveStatus}
      aria-hidden="true"
      title={iconMeta.label}
    >
      <Icon className="ins-tender-svg" strokeWidth={1.75} aria-hidden={true} />
    </span>
  );
}
