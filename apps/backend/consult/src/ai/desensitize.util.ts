/**
 * 国内合规 LLM 调用前的数据脱敏（内存态）。
 */
export function desensitizeForCnLlm(text: string): string {
	return text
		.replace(
			/(?<!\d)(1[3-9]\d{9})(?!\d)/g,
			(m) => `${m.slice(0, 3)}****${m.slice(-4)}`,
		)
		.replace(
			/(?<!\d)(\d{6})(19|20)(\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(\d{3})([0-9Xx])(?!\d)/g,
			"$1****$7",
		);
}
