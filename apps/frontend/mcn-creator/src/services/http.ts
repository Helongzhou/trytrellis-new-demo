import Taro from "@tarojs/taro";

const TOKEN_KEY = "accessToken";

export function getApiBaseUrl(): string {
	if (typeof TARO_APP_API_URL !== "undefined" && TARO_APP_API_URL) {
		return TARO_APP_API_URL;
	}
	return process.env.TARO_APP_API_URL ?? "http://localhost:3011";
}

export function getAccessToken(): string | null {
	try {
		return Taro.getStorageSync(TOKEN_KEY) || null;
	} catch {
		return null;
	}
}

export function setAccessToken(token: string): void {
	Taro.setStorageSync(TOKEN_KEY, token);
}

export function clearAccessToken(): void {
	Taro.removeStorageSync(TOKEN_KEY);
}

export function redirectToLogin(): void {
	clearAccessToken();
	Taro.redirectTo({ url: "/pages/login/index" });
}

export async function apiRequest<T>(
	path: string,
	options: {
		method?: "GET" | "POST";
		data?: unknown;
		auth?: boolean;
	} = {},
): Promise<T> {
	const { method = "GET", data, auth = true } = options;
	const header: Record<string, string> = {
		"Content-Type": "application/json",
	};

	if (auth) {
		const token = getAccessToken();
		if (token) {
			header.Authorization = `Bearer ${token}`;
		}
	}

	try {
		const res = await Taro.request<T>({
			url: `${getApiBaseUrl()}${path}`,
			method,
			data,
			header,
			timeout: 15_000,
		});

		if (res.statusCode === 401 && auth) {
			redirectToLogin();
			throw new Error("未登录或 token 无效");
		}

		if (res.statusCode >= 400) {
			const body = res.data as { message?: string };
			throw new Error(body?.message ?? `请求失败 (${res.statusCode})`);
		}

		return res.data;
	} catch (error) {
		if (error instanceof Error) {
			throw error;
		}
		throw new Error("网络异常，请检查网络");
	}
}

export function showErrorToast(message: string): void {
	Taro.showToast({ title: message, icon: "none", duration: 2500 });
}
