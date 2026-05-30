import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	transpilePackages: [
		"@trytrellis-demo/contracts-consult",
		"@trytrellis-demo/utils",
	],
};

export default nextConfig;
