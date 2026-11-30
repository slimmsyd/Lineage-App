import type {
  AiCompletionRequest,
  AiCompletionResult,
  AiProvider,
} from "./types";

export const AI_NOT_CONFIGURED_MESSAGE = "AI provider not configured";

const unconfiguredProvider: AiProvider = {
  async complete(): Promise<AiCompletionResult> {
    return {
      configured: false,
      message: AI_NOT_CONFIGURED_MESSAGE,
    };
  },
};

// TODO: replace unconfiguredProvider with a concrete AiProvider.
let activeProvider: AiProvider = unconfiguredProvider;

export function setAiProvider(next: AiProvider) {
  activeProvider = next;
}

export async function complete(
  request: AiCompletionRequest
): Promise<AiCompletionResult> {
  return activeProvider.complete(request);
}

export type {
  AiCompletionRequest,
  AiCompletionResult,
  AiMessage,
  AiProvider,
  AiPurpose,
} from "./types";
