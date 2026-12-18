import { proxyLookup } from "./_proxy.ts";

export const onRequestGet = ({ request }: { request: Request }): Promise<Response> => proxyLookup(request, "search");
