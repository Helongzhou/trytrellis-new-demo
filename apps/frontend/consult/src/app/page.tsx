import type { HealthResponse } from "@trytrellis-demo/contracts-consult";
import { PRODUCTS } from "@trytrellis-demo/utils";
import { InvoiceExtractDemo } from "../components/invoice-extract-demo";

const API_URL =
	process.env.NEXT_PUBLIC_API_URL ??
	`http://localhost:${PRODUCTS.consult.apiPort}`;

async function fetchHealth(): Promise<HealthResponse | null> {
	try {
		const res = await fetch(`${API_URL}/health`, { next: { revalidate: 0 } });
		if (!res.ok) return null;
		return res.json() as Promise<HealthResponse>;
	} catch {
		return null;
	}
}

export default async function ConsultHomePage() {
	const health = await fetchHealth();

	return (
		<main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
			<h1>AI Medical Consultation</h1>
			<p>frontend/consult → backend/consult</p>
			<section style={{ marginTop: "1.5rem" }}>
				<h2>API health</h2>
				{health ? (
					<pre
						style={{
							background: "#f4f4f5",
							padding: "1rem",
							borderRadius: "8px",
						}}
					>
						{JSON.stringify(health, null, 2)}
					</pre>
				) : (
					<p>
						Start consult stack: <code>pnpm dev:consult</code>
					</p>
				)}
			</section>
			<InvoiceExtractDemo />
		</main>
	);
}
