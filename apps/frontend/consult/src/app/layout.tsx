import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "AI Medical Consultation",
	description: "AI-powered medical consultation app",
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
