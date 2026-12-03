import { NextResponse } from "next/server";
import OpenAI from "openai";

import { verifyServerIdentity } from "@/lib/auth/serverIdentity";
import { CoachRequestError, parseCoachRequest } from "@/lib/ai/coachRequest";
import { reserveCoachUsage } from "@/lib/ai/coachUsage";

import {
  buildOperationsNote,
  buildCoachActions,
  buildCoachTitle,
  buildNextBestStep,
  getBuildStageFromSummary,
  resolveBuildStage
} from "@/lib/ai/coachActions";
import { COACH_RECENT_MESSAGE_LIMIT, getCoachTextModel } from "@/lib/ai/coachConfig";
import { buildCoachContextBlock, buildConversationTranscript } from "@/lib/ai/coachContext";
import { generateCoachImage } from "@/lib/ai/coachImage";
import { updateCoachSummary } from "@/lib/ai/coachMemory";
import { buildCoachSystemPrompt } from "@/lib/ai/coachPrompt";
import { detectCoachMode, getCoachModeLabel } from "@/lib/ai/coachRouter";
import { coachStructuredFormats, safeParseStructuredMode } from "@/lib/ai/coachSchemas";
import {
  CoachContext,
  CoachConversationMessageInput,
  CoachMode,
  CoachResponse
} from "@/lib/ai/coachTypes";
import { businesses } from "@/data/businesses";
import {
  canUseCoachMode,
  getRequiredTierForCoachMode,
  getUpgradeMessage,
  tierLabels
} from "@/utils/access";

export const maxDuration = 90;

function createOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing.");
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY, maxRetries: 0, timeout: 25000, logLevel: "off" });
}

function getBusinessContext(context?: CoachContext) {
  const matchedBusiness = context?.businessId
    ? businesses.find((business) => business.id === context.businessId)
    : undefined;

  return {
    ...context,
    businessType: context?.businessType ?? matchedBusiness?.name,
    entryOffer: context?.entryOffer ?? matchedBusiness?.recommended_first_offer,
    budgetRange: context?.budgetRange ?? matchedBusiness?.startup_cost_range,
    preferredPositioning: context?.preferredPositioning ?? "premium, responsive, trustworthy"
  };
}

async function generateStructuredModeResponse(
  openai: OpenAI,
  mode: Exclude<CoachMode, "general" | "image">,
  message: string,
  context: CoachContext | undefined,
  summary: string | undefined,
  recentMessages: CoachConversationMessageInput[] | undefined
): Promise<CoachResponse> {
  const format = coachStructuredFormats[mode];
  const contextBlock = buildCoachContextBlock(context, summary);

  const response = await openai.responses.create({
    model: getCoachTextModel(mode, context?.accessTier ?? "pro"),
    instructions: buildCoachSystemPrompt(mode),
    input: [
      contextBlock,
      buildConversationTranscript(recentMessages?.slice(-COACH_RECENT_MESSAGE_LIMIT) ?? [], message)
    ].filter(Boolean).join("\n\n"),
    max_output_tokens: 2500,
    store: false,
    text: {
      verbosity: "medium",
      format
    }
  });

  const structured = safeParseStructuredMode(mode, response.output_text);

  if (structured) {
    return {
      mode,
      title: buildCoachTitle(mode, context),
      text: response.output_text,
      structured
    };
  }

  return {
    mode,
    title: buildCoachTitle(mode, context),
    text: response.output_text
  };
}

async function generateGeneralModeResponse(
  openai: OpenAI,
  mode: CoachMode,
  message: string,
  context: CoachContext | undefined,
  summary: string | undefined,
  recentMessages: CoachConversationMessageInput[] | undefined
): Promise<CoachResponse> {
  const contextBlock = buildCoachContextBlock(context, summary);

  const response = await openai.responses.create({
    model: getCoachTextModel(mode, context?.accessTier ?? "pro"),
    instructions: buildCoachSystemPrompt(mode),
    input: [
      contextBlock,
      buildConversationTranscript(recentMessages?.slice(-COACH_RECENT_MESSAGE_LIMIT) ?? [], message)
    ].filter(Boolean).join("\n\n"),
    max_output_tokens: 2500,
    store: false,
    text: {
      verbosity: "medium"
    }
  });

  return {
    mode,
    title: buildCoachTitle(mode, context),
    text: response.output_text
  };
}

export async function POST(req: Request) {
  try {
    const identity = await verifyServerIdentity(req);
    if (!identity) {
      return NextResponse.json({ error: "Sign in again to use AI Coach." }, { status: 401 });
    }

    const body = await parseCoachRequest(req);
    const { message } = body;
    const accessTier = identity.tier;
    const context = { ...getBusinessContext(body.context), accessTier };
    const mode = detectCoachMode(message, body.requestedMode);
    const requiredTier = getRequiredTierForCoachMode(mode);

    if (!canUseCoachMode(accessTier, mode)) {
      return NextResponse.json(
        {
          error: `${tierLabels[requiredTier]} tier required for ${getCoachModeLabel(mode).toLowerCase()}.`,
          requiredTier,
          upgradeMessage: getUpgradeMessage(requiredTier)
        },
        { status: 403 }
      );
    }

    const openai = createOpenAIClient();
    const reservation = await reserveCoachUsage(identity.userId, accessTier, mode);
    if (reservation !== "allowed") {
      const error =
        reservation === "rate_limited"
          ? "You’re sending requests too quickly. Try again shortly."
          : reservation === "account_limit"
            ? "Your daily AI Coach allowance has been reached."
            : "AI Coach has reached its daily capacity.";
      return NextResponse.json(
        { error, code: reservation },
        { status: 429, headers: reservation === "rate_limited" ? { "Retry-After": "60" } : undefined }
      );
    }
    const summary = body.conversation?.summary;
    const recentMessages = body.conversation?.recentMessages ?? [];
    const previousBuildStage = getBuildStageFromSummary(summary);
    const buildStage = resolveBuildStage(mode, message, previousBuildStage);

    let response: CoachResponse;

    if (mode === "image") {
      const imageResult = await generateCoachImage(
        openai,
        message,
        context,
        accessTier,
        summary,
        body.imageRefinement
      );
      response = {
        mode,
        title: imageResult.title,
        text: imageResult.text,
        image: imageResult.image
      };
    } else if (
      mode === "pricing" ||
      mode === "checklist" ||
      mode === "script" ||
      mode === "marketing" ||
      mode === "sop" ||
      mode === "followup"
    ) {
      response = await generateStructuredModeResponse(
        openai,
        mode,
        message,
        context,
        summary,
        recentMessages
      );
    } else {
      response = await generateGeneralModeResponse(
        openai,
        mode,
        message,
        context,
        summary,
        recentMessages
      );
    }

    const actions = buildCoachActions(mode, context, response, buildStage);
    const primaryAction = actions[0];
    const { nextStep, secondaryNextSteps } = buildNextBestStep(mode, context, response, buildStage);
    const anchorBridge = buildOperationsNote(mode, message, response);
    const suggestions = response.mode === "image" ? response.image?.refinements ?? [] : actions.map((action) => action.label);
    const enhancedResponse: CoachResponse = {
      ...response,
      buildStage,
      suggestions,
      primaryAction,
      actions,
      nextStep,
      secondaryNextSteps,
      anchorBridge
    };

    const updatedSummary = updateCoachSummary(summary, context, mode, message, enhancedResponse);

    return NextResponse.json(
      { ...enhancedResponse, updatedSummary },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof CoachRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    // Provider errors can contain request content or credential details.
    console.error("AI Coach request failed");
    return NextResponse.json({ error: "AI Coach is temporarily unavailable. Try again later." }, { status: 503 });
  }
}
