import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	transpilePackages: [
		"@trytrellis-demo/contracts-consult",
		"@trytrellis-demo/shared",
		"@trytrellis-demo/ui",
		"@trytrellis-demo/utils",
	],
};

export default nextConfig;
