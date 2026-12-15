import type { Metadata } from "next";
import { AdminClient } from "@/components/studio/AdminClient";
import "../studio.css";

// Statically exportable: the dashboard is a client component that uses the
// server-side session cookie (staging Worker) or the admin token header.
// No admin credential is ever read from the URL or baked into the export.
export const metadata: Metadata = {
  title: "Studio job dashboard | SourceRating Studio",
  robots: { index: false, follow: false },
};

export default function StudioAdminPage() {
  const configured = Boolean(process.env.STUDIO_ADMIN_TOKEN);
  return (
    <div className="ws-page">
      <AdminClient configured={configured} />
    </div>
  );
}
