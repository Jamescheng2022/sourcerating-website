import { proxySubscription } from "@/lib/subscribe-proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: Request) {
  return proxySubscription(request, "unsubscribe");
}

export function POST(request: Request) {
  return proxySubscription(request, "unsubscribe");
}
