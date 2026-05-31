import { Button, Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useEffect } from "react";
import {
	isH5Development,
	isH5Production,
	loginDev,
	loginWechat,
} from "../../services/auth";
import { getAccessToken, getApiBaseUrl } from "../../services/http";

export default function LoginPage() {
	useEffect(() => {
		if (getAccessToken()) {
			Taro.redirectTo({ url: "/pages/index/index" });
		}
	}, []);

	return (
		<View className="container">
			<Text className="title">达人登录</Text>
			<Text className="subtitle">Healthcare MCN Creator</Text>

			{process.env.TARO_ENV === "weapp" && (
				<View className="card">
					<Button className="btn-primary" onClick={() => loginWechat()}>
						微信一键登录
					</Button>
				</View>
			)}

			{isH5Development() && (
				<View className="card">
					<Button className="btn-primary" onClick={() => loginDev()}>
						Dev 达人登录
					</Button>
					<Text className="debug">API: {getApiBaseUrl()}</Text>
				</View>
			)}

			{isH5Production() && (
				<View className="card">
					<Text className="empty-title">请使用微信小程序访问达人端</Text>
					<Text className="empty-subtitle">[HITL] 小程序码占位</Text>
				</View>
			)}
		</View>
	);
}
