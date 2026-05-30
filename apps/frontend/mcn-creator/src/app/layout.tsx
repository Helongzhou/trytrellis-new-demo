import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Healthcare MCN — Creator",
	description: "Creator portal for healthcare MCN platform",
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="zh-CN">
			<body>{children}</body>
		</html>
	);
}
