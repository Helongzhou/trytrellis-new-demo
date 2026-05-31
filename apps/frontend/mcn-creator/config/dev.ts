import type { UserConfigExport } from "@tarojs/cli";

export default {
	env: {
		NODE_ENV: '"development"',
	},
	defineConstants: {},
	mini: {},
	h5: {
		devServer: {
			port: 3020,
		},
	},
} satisfies UserConfigExport<"vite">;
