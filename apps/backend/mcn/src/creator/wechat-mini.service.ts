import { Injectable, Logger } from "@nestjs/common";

export interface WechatSession {
	openid: string;
	sessionKey?: string;
}

@Injectable()
export class WechatMiniService {
	private readonly logger = new Logger(WechatMiniService.name);

	isConfigured(): boolean {
		return Boolean(
			process.env.WECHAT_MINI_APP_ID && process.env.WECHAT_MINI_APP_SECRET,
		);
	}

	isMockEnabled(): boolean {
		return process.env.WECHAT_MOCK === "success";
	}

	async code2Session(code: string): Promise<WechatSession> {
		if (this.isConfigured()) {
			return this.fetchCode2Session(code);
		}

		if (this.isMockEnabled() && process.env.NODE_ENV !== "production") {
			this.logger.log(`WECHAT_MOCK code2Session for code=${code.slice(0, 8)}…`);
			return { openid: `mock_${code.slice(0, 16)}`, sessionKey: "mock" };
		}

		throw new WechatNotConfiguredError();
	}

	private async fetchCode2Session(code: string): Promise<WechatSession> {
		const appId = process.env.WECHAT_MINI_APP_ID;
		const secret = process.env.WECHAT_MINI_APP_SECRET;
		const url = new URL("https://api.weixin.qq.com/sns/jscode2session");
		url.searchParams.set("appid", appId ?? "");
		url.searchParams.set("secret", secret ?? "");
		url.searchParams.set("js_code", code);
		url.searchParams.set("grant_type", "authorization_code");

		const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
		if (!res.ok) {
			this.logger.error(`WeChat API HTTP ${res.status}`);
			throw new WechatApiError();
		}

		const body = (await res.json()) as {
			openid?: string;
			session_key?: string;
			errcode?: number;
			errmsg?: string;
		};

		if (body.errcode || !body.openid) {
			this.logger.error(
				`WeChat API errcode=${body.errcode} errmsg=${body.errmsg}`,
			);
			if (body.errcode === 40029 || body.errcode === 40163) {
				throw new InvalidWechatCodeError();
			}
			throw new WechatApiError();
		}

		return { openid: body.openid, sessionKey: body.session_key };
	}
}

export class WechatNotConfiguredError extends Error {
	readonly code = "WECHAT_NOT_CONFIGURED";
}

export class WechatApiError extends Error {
	readonly code = "WECHAT_API_ERROR";
}

export class InvalidWechatCodeError extends Error {
	readonly code = "INVALID_CODE";
}
