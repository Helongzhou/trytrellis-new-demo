import { Button, Text, View } from "@tarojs/components";
import { useDidShow } from "@tarojs/taro";
import type { CreatorMeResponse } from "@trytrellis-demo/contracts-mcn";
import { useCallback, useState } from "react";
import { fetchCreatorMe } from "../../services/auth";
import {
	getAccessToken,
	redirectToLogin,
	showErrorToast,
} from "../../services/http";

type PageStatus = "loading" | "error" | "ready";

export default function IndexPage() {
	const [status, setStatus] = useState<PageStatus>("loading");
	const [profile, setProfile] = useState<CreatorMeResponse | null>(null);
	const [errorMessage, setErrorMessage] = useState("");

	const loadProfile = useCallback(async () => {
		if (!getAccessToken()) {
			redirectToLogin();
			return;
		}

		setStatus("loading");
		setErrorMessage("");
		try {
			const me = await fetchCreatorMe();
			setProfile(me);
			setStatus("ready");
		} catch (error) {
			const message = error instanceof Error ? error.message : "加载失败";
			setErrorMessage(message);
			setStatus("error");
			showErrorToast(message);
		}
	}, []);

	useDidShow(() => {
		loadProfile();
	});

	if (status === "loading") {
		return (
			<View className="container">
				<Text className="subtitle">加载中…</Text>
			</View>
		);
	}

	if (status === "error") {
		return (
			<View className="container">
				<Text className="error-text">{errorMessage || "加载失败"}</Text>
				<Button className="btn-primary" onClick={() => loadProfile()}>
					重试
				</Button>
			</View>
		);
	}

	return (
		<View className="container">
			<View className="card">
				<Text className="profile-name">{profile?.displayName ?? "达人"}</Text>
				<Text className="profile-role">角色：{profile?.role ?? "creator"}</Text>
			</View>

			<View className="card">
				<Text className="empty-title">暂无待接任务</Text>
				<Text className="empty-subtitle">请等待商家发布活动</Text>
			</View>
		</View>
	);
}
