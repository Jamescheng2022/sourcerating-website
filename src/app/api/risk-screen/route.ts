import { handleRiskScreen } from "@/lib/risk-screen-handler";

export async function POST(request: Request) {
  return handleRiskScreen(request, {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    CONTACT_TO: process.env.CONTACT_TO,
    DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
    DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL,
  });
}
