import { defineConfig, type UserConfigExport } from "@tarojs/cli";
import devConfig from "./dev";
import prodConfig from "./prod";

const apiUrl = process.env.TARO_APP_API_URL ?? "http://localhost:3011";

const platformPlugin =
	process.env.TARO_ENV === "weapp"
		? "@tarojs/plugin-platform-weapp"
		: "@tarojs/plugin-platform-h5";

export default defineConfig<"vite">(async (merge) => {
	const outputRoot = `dist/${process.env.TARO_ENV ?? "h5"}`;
	const baseConfig: UserConfigExport<"vite"> = {
		projectName: "mcn-creator",
		date: "2026-5-30",
		designWidth: 750,
		deviceRatio: {
			640: 2.34 / 2,
			750: 1,
			375: 2,
			828: 1.81 / 2,
		},
		sourceRoot: "src",
		outputRoot,
		plugins: ["@tarojs/plugin-framework-react", platformPlugin],
		defineConstants: {
			TARO_APP_API_URL: JSON.stringify(apiUrl),
		},
		copy: {
			patterns: [],
			options: {},
		},
		framework: "react",
		compiler: "vite",
		mini: {
			postcss: {
				pxtransform: {
					enable: true,
					config: {},
				},
			},
		},
		h5: {
			publicPath: "/",
			staticDirectory: "static",
			router: {
				mode: "hash",
			},
			postcss: {
				autoprefixer: {
					enable: true,
					config: {},
				},
			},
		},
	};

	if (process.env.NODE_ENV === "development") {
		return merge({}, baseConfig, devConfig);
	}
	return merge({}, baseConfig, prodConfig);
});
