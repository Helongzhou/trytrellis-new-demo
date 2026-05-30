import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	transpilePackages: [
		"@trytrellis-demo/contracts-mcn",
		"@trytrellis-demo/utils",
	],
};

export default nextConfig;
