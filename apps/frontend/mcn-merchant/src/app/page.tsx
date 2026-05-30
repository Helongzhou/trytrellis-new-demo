import type { HealthResponse } from "@trytrellis-demo/contracts-mcn";
import { PRODUCTS } from "@trytrellis-demo/utils";

const API_URL =
	process.env.NEXT_PUBLIC_API_URL ?? `http://localhost:${PRODUCTS.mcn.apiPort}`;

async function fetchHealth(): Promise<HealthResponse | null> {
	try {
		const res = await fetch(`${API_URL}/health`, { next: { revalidate: 0 } });
		if (!res.ok) return null;
		return res.json() as Promise<HealthResponse>;
	} catch {
		return null;
	}
}

export default async function MerchantHomePage() {
	const health = await fetchHealth();

	return (
		<main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
			<h1>Healthcare MCN — Merchant</h1>
			<p>商家端 · frontend/mcn-merchant → backend/mcn</p>
			<section style={{ marginTop: "1.5rem" }}>
				<h2>API health</h2>
				{health ? (
					<pre
						style={{
							background: "#f0fdf4",
							padding: "1rem",
							borderRadius: "8px",
						}}
					>
						{JSON.stringify(health, null, 2)}
					</pre>
				) : (
					<p>
						Start MCN stack: <code>pnpm dev:mcn</code>
					</p>
				)}
			</section>
		</main>
	);
}
