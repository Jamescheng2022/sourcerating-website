import type { Metadata } from "next";
import { PreviewClient } from "@/components/studio/PreviewClient";
import "../../studio.css";

export function generateStaticParams() {
  return [{ token: "preview" }];
}

export const metadata: Metadata = {
  title: "Private preview | SourceRating Studio",
  description: "Private customer preview. Not indexed.",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <PreviewClient token={token} />;
}
