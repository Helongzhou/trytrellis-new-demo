import type {
	AiProvider,
	ChatCompletionRequest,
	ChatCompletionResponse,
	ChatStreamChunk,
} from "./types";

/** Local dev provider — no external API required */
export class MockAiProvider implements AiProvider {
	readonly name = "mock";

	async complete(
		request: ChatCompletionRequest,
	): Promise<ChatCompletionResponse> {
		const lastUser = [...request.messages]
			.reverse()
			.find((m) => m.role === "user");
		return {
			content: `[mock] Received: ${lastUser?.content ?? "(empty)"}`,
			model: request.model ?? "mock-model",
			provider: this.name,
		};
	}

	async *stream(
		request: ChatCompletionRequest,
	): AsyncIterable<ChatStreamChunk> {
		const result = await this.complete(request);
		for (const word of result.content.split(" ")) {
			yield { delta: `${word} `, done: false };
		}
		yield { delta: "", done: true };
	}
}
