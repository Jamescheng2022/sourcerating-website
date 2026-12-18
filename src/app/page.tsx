// "/" is SR Studio: the same experience, chrome and fonts as /studio/en/v2, which
// stays available. SR Insight lives at /blog. Old search and topic links on "/"
// are redirected there (next.config.ts, and the Pages Function on Cloudflare).
import StudioLayout from "./studio/layout";
import StudioV2Page from "./studio/[locale]/v2/page";
import { getExt } from "@/lib/studio/ext-i18n";
import { getGrowth } from "@/lib/studio/growth-i18n";
import { generatePageMetadata } from "@/lib/metadata";
import { STUDIO_PREVIEW_BUILD } from "@/lib/studio/seo";

export const metadata = generatePageMetadata({ title: `${getExt("en").feedTitle} · SR Studio`, description: getGrowth("en").feedLead, path: "/", noIndex: STUDIO_PREVIEW_BUILD });

export default function HomePage() {
  return (
    <StudioLayout>
      <StudioV2Page params={Promise.resolve({ locale: "en" })} />
    </StudioLayout>
  );
}
