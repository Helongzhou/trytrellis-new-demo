"use client";

export type AiConfirmPanelProps<T> = {
	title?: string;
	data: T;
	provider: string;
	confidence?: number;
	onConfirm: () => void;
	onReject: () => void;
};

export function AiConfirmPanel<T>({
	title = "AI 提取成功 — 请确认",
	data,
	provider,
	confidence,
	onConfirm,
	onReject,
}: AiConfirmPanelProps<T>) {
	return (
		<div
			style={{
				border: "1px solid #22c55e",
				borderRadius: "8px",
				padding: "1rem",
				background: "#f0fdf4",
			}}
		>
			<h3>{title}</h3>
			<p style={{ color: "#64748b", fontSize: "0.875rem" }}>
				Provider: {provider}
				{confidence !== undefined
					? ` · 置信度 ${(confidence * 100).toFixed(0)}%`
					: ""}
			</p>
			<pre
				style={{
					background: "#fff",
					padding: "0.75rem",
					borderRadius: "6px",
					overflow: "auto",
					fontSize: "0.8125rem",
				}}
			>
				{JSON.stringify(data, null, 2)}
			</pre>
			<div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
				<button type="button" onClick={onConfirm}>
					确认提交
				</button>
				<button type="button" onClick={onReject}>
					不对，手动修改
				</button>
			</div>
		</div>
	);
}
