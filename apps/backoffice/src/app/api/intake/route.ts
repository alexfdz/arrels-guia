import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { submitIntakeToQueue } from "@/lib/store";
import { IntakeChannel, ProposedUpdate, TriageFlag } from "@/lib/types";
import { extractAddress, extractCoords, parseStructuredFields } from "@/lib/triage-engine";
import { distanceMeters, geocodeBarcelonaAddress } from "@/lib/geocode";

const VALID_CHANNELS = new Set<IntakeChannel>([
  "whatsapp",
  "instagram",
  "email",
  "phone",
  "partner_form",
  "excel_import",
]);

export async function OPTIONS() {
  return optionsCors();
}

/**
 * Public / Partner / WhatsApp Bot Intake Endpoint.
 * Runs automated 5-gate triage and queues the submission for Arrels human validation.
 * NEVER overwrites live published records automatically.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      channel?: IntakeChannel;
      senderName?: string;
      senderHandle?: string;
      rawContent?: string;
      resourceId?: string | null;
      proposedData?: ProposedUpdate;
    };

    const channel: IntakeChannel =
      body.channel && VALID_CHANNELS.has(body.channel) ? body.channel : "partner_form";

    const rawContent = (body.rawContent || "").trim();
    if (!rawContent && !body.proposedData) {
      return jsonWithCors(
        { error: "Provide rawContent or proposedData to submit an update." },
        { status: 400 }
      );
    }

    // Auto-locate: for messages with a street address, look up the real Barcelona map pin.
    //  - No coordinates given  -> fill them from the address (flagged for reviewer).
    //  - Coordinates given     -> cross-check against the address (flag if > 400 m apart).
    let explicitProposal: ProposedUpdate | undefined = body.proposedData;
    const extraFlags: TriageFlag[] = [];
    if (rawContent && !body.resourceId) {
      const structured = parseStructuredFields(rawContent);
      const address = body.proposedData?.address || structured.address || extractAddress(rawContent);
      const given =
        body.proposedData?.lat !== undefined && body.proposedData?.lng !== undefined
          ? { lat: body.proposedData.lat, lng: body.proposedData.lng }
          : structured.lat !== undefined && structured.lng !== undefined
            ? { lat: structured.lat, lng: structured.lng }
            : extractCoords(rawContent);
      if (address) {
        const geo = await geocodeBarcelonaAddress(address);
        if (geo && !given) {
          explicitProposal = { ...(explicitProposal || {}), lat: geo.lat, lng: geo.lng };
          extraFlags.push({
            code: "COORDS_FROM_ADDRESS",
            severity: "info",
            label: "Map Pin Located From Address",
            detail: `No coordinates in message — located "${address}" at ${geo.lat}, ${geo.lng} (OpenStreetMap). Check the pin before publishing.`,
          });
        } else if (geo && given) {
          const dist = distanceMeters(given.lat, given.lng, geo.lat, geo.lng);
          extraFlags.push(
            dist <= 400
              ? {
                  code: "COORDS_VERIFIED",
                  severity: "info",
                  label: "Coordinates Verified Against Address",
                  detail: `Sent pin is ${dist} m from "${address}" on OpenStreetMap — consistent.`,
                }
              : {
                  code: "COORDS_MISMATCH",
                  severity: "danger",
                  label: "Coordinates Don't Match Address",
                  detail: `Sent pin is ${dist} m away from "${address}" (OpenStreetMap: ${geo.lat}, ${geo.lng}). Fix before publishing.`,
                }
          );
        }
      }
    }

    const item = submitIntakeToQueue({
      channel,
      senderName: body.senderName || "External Partner",
      senderHandle: body.senderHandle || "web-form",
      rawContent: rawContent || JSON.stringify(body.proposedData),
      explicitResourceId: body.resourceId ?? null,
      explicitProposal,
      extraFlags,
    });

    return jsonWithCors(
      {
        status: "queued_for_arrels_validation",
        publishedImmediately: false,
        message:
          "Update processed by automated triage and queued for Arrels staff validation. Live published data was NOT modified.",
        intake: item,
      },
      { status: 201 }
    );
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to process intake submission" },
      { status: 500 }
    );
  }
}
