export type AIProviderType = "openai" | "gemini" | "claude" | "grok" | "custom";

export interface AIProviderConfig {
  id: string;
  provider: AIProviderType;
  label: string;
  baseUrl?: string;
  model: string;
  source: "manual" | "auto-discovered";
}
