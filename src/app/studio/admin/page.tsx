import type { Metadata } from "next";
import { AdminClient } from "@/components/studio/AdminClient";
import "../studio.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio job dashboard | SourceRating Studio",
  robots: { index: false, follow: false },
};

export default async function StudioAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  const configured = Boolean(process.env.STUDIO_ADMIN_TOKEN);
  return (
    <div className="ws-page">
      <AdminClient adminKey={key ?? ""} configured={configured} />
    </div>
  );
}
