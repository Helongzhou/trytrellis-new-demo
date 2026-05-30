export const APP_NAME = "Health Platform Monorepo";

export const PRODUCTS = {
	consult: {
		label: "AI Medical Consultation",
		webPort: 3000,
		apiPort: 3001,
	},
	mcn: {
		label: "Healthcare MCN Platform",
		merchantPort: 3010,
		creatorPort: 3020,
		apiPort: 3011,
	},
} as const;
