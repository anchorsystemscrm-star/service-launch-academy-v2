import { COACH_RECENT_MESSAGE_LIMIT } from "@/lib/ai/coachConfig";
import type { CoachContext, CoachImageRefinement, CoachMode, CoachRequest } from "@/lib/ai/coachTypes";

const MAX_REQUEST_BYTES = 64 * 1024;
const MODES: CoachMode[] = ["general", "pricing", "checklist", "script", "followup", "marketing", "sop", "image"];
const ASSET_TYPES = ["logo", "flyer", "truck_wrap", "social_ad", "yard_sign", "general"];
const TEXT_FIELDS = [
  "businessId", "businessName", "businessType", "businessDescription", "serviceModel", "phase",
  "entryOffer", "secondaryOffer", "keyInclusions", "serviceArea", "targetCustomer", "priceFloor",
  "pricingNotes", "packageIdeas", "marketNotes", "phone", "bookingMethod", "paymentMethod",
  "leadSourcePlan", "salesProcessNotes", "objectionHandlingNotes", "automationNotes", "focusThisWeek",
  "focusSupportNote", "toneMessagingNotes", "goal30Day", "goal90Day", "revenueGoal", "milestoneNotes",
  "benchmarkSummary", "budgetRange", "city", "state", "zip", "selectedCategory", "preferredPositioning"
] as const;
const COUNT_FIELDS = ["leadCount", "quotedCount", "bookedCount", "completedCount"] as const;

export class CoachRequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

function invalid(): never {
  throw new CoachRequestError(400, "Invalid AI Coach request.");
}

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || !value || Array.isArray(value)) {
    invalid();
  }
  return value as Record<string, unknown>;
}

function text(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) invalid();
  return value.trim();
}

function boundedList(value: unknown, count: number) {
  if (!Array.isArray(value) || value.length > count) invalid();
  return value as unknown[];
}

function parseContext(value: unknown): CoachContext {
  const raw = object(value);
  const context: CoachContext = {};
  let remainingText = 8000;
  for (const key of TEXT_FIELDS) {
    if (raw[key] !== undefined) {
      if (typeof raw[key] !== "string") invalid();
      const field = raw[key].trim().slice(0, Math.min(remainingText, 1800));
      remainingText -= field.length;
      context[key] = field;
    }
  }
  for (const key of COUNT_FIELDS) {
    const count = raw[key];
    if (count !== undefined) {
      if (typeof count !== "number" || !Number.isFinite(count) || Math.abs(count) > 1000000) invalid();
      context[key] = count;
    }
  }
  if (raw.completedTasks !== undefined) {
    context.completedTasks = boundedList(raw.completedTasks, 8).map((task) => text(task, 200));
  }
  return context;
}

function parseRefinement(value: unknown): CoachImageRefinement {
  const raw = object(value);
  const refinement: CoachImageRefinement = {
    sourcePrompt: text(raw.sourcePrompt, 4000),
    instruction: text(raw.instruction, 1000)
  };
  if (raw.assetType !== undefined) {
    if (typeof raw.assetType !== "string" || !ASSET_TYPES.includes(raw.assetType)) invalid();
    refinement.assetType = raw.assetType as CoachImageRefinement["assetType"];
  }
  if (raw.transparentBackground !== undefined) {
    if (typeof raw.transparentBackground !== "boolean") invalid();
    refinement.transparentBackground = raw.transparentBackground;
  }
  return refinement;
}

async function readJson(request: Request): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && Number(length) > MAX_REQUEST_BYTES) {
    throw new CoachRequestError(413, "AI Coach request is too large.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new CoachRequestError(415, "Send AI Coach requests as JSON.");
  }
  const reader = request.body?.getReader();
  if (!reader) invalid();

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_REQUEST_BYTES) {
        void reader.cancel().catch(() => {});
        throw new CoachRequestError(413, "AI Coach request is too large.");
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch (error) {
    if (error instanceof CoachRequestError) throw error;
    invalid();
  } finally {
    reader.releaseLock();
  }
}

export async function parseCoachRequest(request: Request): Promise<CoachRequest> {
  const raw = object(await readJson(request));
  const message = text(raw.message, 2000);
  if (!message) invalid();

  const parsed: CoachRequest = { message };
  if (raw.requestedMode !== undefined) {
    if (!MODES.includes(raw.requestedMode as CoachMode)) invalid();
    parsed.requestedMode = raw.requestedMode as CoachMode;
  }
  if (raw.context !== undefined) parsed.context = parseContext(raw.context);
  if (raw.imageRefinement !== undefined) parsed.imageRefinement = parseRefinement(raw.imageRefinement);

  if (raw.conversation !== undefined) {
    const conversation = object(raw.conversation);
    parsed.conversation = {};
    if (conversation.summary !== undefined) parsed.conversation.summary = text(conversation.summary, 1500);
    if (conversation.recentMessages !== undefined) {
      parsed.conversation.recentMessages = boundedList(conversation.recentMessages, COACH_RECENT_MESSAGE_LIMIT).map((entry) => {
        const turn = object(entry);
        if (turn.role !== "user" && turn.role !== "assistant") invalid();
        return { role: turn.role, content: text(turn.content, 2000) };
      });
    }
  }
  return parsed;
}
