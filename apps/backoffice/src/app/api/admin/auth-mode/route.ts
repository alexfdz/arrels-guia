import { jsonWithCors, optionsCors } from "@/lib/cors";
import { getConfiguredAdminPin, isDemoAuthEnabled } from "@/lib/auth";

export async function OPTIONS() {
  return optionsCors();
}

export async function GET() {
  return jsonWithCors({
    demoMode: isDemoAuthEnabled(),
    configured: getConfiguredAdminPin() !== null,
  });
}
