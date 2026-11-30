export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type AiPurpose = "chat" | "life-clock";

export interface AiCompletionRequest {
  messages: AiMessage[];
  purpose?: AiPurpose;
}

export interface AiCompletionResult {
  configured: boolean;
  message: string;
  audioBase64?: string;
  contentType?: string;
}

/**
 * Plug a model provider in later by implementing this interface
 * and passing it to setAiProvider in ./index.ts.
 */
export interface AiProvider {
  complete(request: AiCompletionRequest): Promise<AiCompletionResult>;
}
