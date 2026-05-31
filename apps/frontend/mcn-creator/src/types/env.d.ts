declare namespace NodeJS {
	interface ProcessEnv {
		TARO_ENV: "weapp" | "h5" | "rn" | "tt" | "quickapp" | "qq" | "jd";
		TARO_APP_API_URL: string;
		NODE_ENV: "development" | "production";
	}
}

declare const TARO_APP_API_URL: string;
