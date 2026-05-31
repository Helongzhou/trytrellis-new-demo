import Taro from "@tarojs/taro";
import type {
	AuthTokenResponse,
	CreatorMeResponse,
} from "@trytrellis-demo/contracts-mcn";
import { apiRequest, setAccessToken, showErrorToast } from "./http";

export async function loginWechat(): Promise<void> {
	try {
		const loginResult = await Taro.login();
		if (!loginResult.code) {
			showErrorToast("微信登录失败");
			return;
		}
		const data = await apiRequest<AuthTokenResponse>("/creator/auth/wechat", {
			method: "POST",
			data: { code: loginResult.code },
			auth: false,
		});
		setAccessToken(data.accessToken);
		await Taro.redirectTo({ url: "/pages/index/index" });
	} catch (error) {
		showErrorToast(error instanceof Error ? error.message : "微信登录失败");
	}
}

export async function loginDev(): Promise<void> {
	try {
		const data = await apiRequest<AuthTokenResponse>("/creator/auth/dev", {
			method: "POST",
			data: {},
			auth: false,
		});
		setAccessToken(data.accessToken);
		await Taro.redirectTo({ url: "/pages/index/index" });
	} catch (error) {
		showErrorToast(error instanceof Error ? error.message : "Dev 登录失败");
	}
}

export async function fetchCreatorMe(): Promise<CreatorMeResponse> {
	return apiRequest<CreatorMeResponse>("/creator/me");
}

export function isH5Production(): boolean {
	return process.env.TARO_ENV === "h5" && process.env.NODE_ENV === "production";
}

export function isH5Development(): boolean {
	return process.env.TARO_ENV === "h5" && process.env.NODE_ENV !== "production";
}
