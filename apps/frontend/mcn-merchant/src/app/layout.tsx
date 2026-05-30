import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Healthcare MCN — Merchant",
	description: "Merchant portal for healthcare MCN platform",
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
