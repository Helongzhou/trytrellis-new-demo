import { MockAiProvider } from "./mock";
import { ParentCompanyAiProvider } from "./parent-company";
import type { AiProvider, AiProviderConfig } from "./types";

export function createAiProvider(config: AiProviderConfig): AiProvider {
	switch (config.provider) {
		case "parent-company": {
			if (!config.baseUrl || !config.apiKey) {
				throw new Error(
					"AI_PROVIDER=parent-company requires AI_BASE_URL and AI_API_KEY",
				);
			}
			return new ParentCompanyAiProvider(
				config.baseUrl.replace(/\/$/, ""),
				config.apiKey,
				config.defaultModel ?? "default",
				config.timeoutMs,
			);
		}
		case "mock":
			return new MockAiProvider();
		default:
			throw new Error(`Unknown AI provider: ${config.provider}`);
	}
}

export function createAiProviderFromEnv(
	env: NodeJS.ProcessEnv = process.env,
): AiProvider {
	return createAiProvider({
		provider: env.AI_PROVIDER ?? "mock",
		baseUrl: env.AI_BASE_URL,
		apiKey: env.AI_API_KEY,
		defaultModel: env.AI_DEFAULT_MODEL,
		timeoutMs: env.AI_TIMEOUT_MS
			? Number.parseInt(env.AI_TIMEOUT_MS, 10)
			: undefined,
	});
}
