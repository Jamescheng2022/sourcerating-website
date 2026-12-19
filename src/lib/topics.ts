export const topics = ["All", "Supplier & Factory", "Production & Products", "Quality & Inspection", "Pricing & Negotiation", "Packaging & Logistics", "Policy & Customs", "Contracts & Payment", "Markets"];
export function articleTopics(_slug: string, topic?: string): string[] {
 return topic && topics.slice(1).includes(topic) ? [topic] : [];
}
