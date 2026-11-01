import type { NextConfig } from 'next';

const svgrOptions = {
	icon: true,
	svgoConfig: {
		plugins: [
			{
				name: 'preset-default',
				params: { overrides: { removeViewBox: false } },
			},
		],
	},
};

const nextConfig: NextConfig = {
	reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
	turbopack: {
		rules: {
			'*.svg': {
				loaders: [{ loader: '@svgr/webpack', options: svgrOptions }],
				as: '*.js',
			},
		},
	},
	webpack(config) {
		const fileLoaderRule = config.module.rules.find((rule: { test?: RegExp }) =>
			rule.test?.test?.('.svg'),
		);
		if (fileLoaderRule) {
			fileLoaderRule.exclude = /\.svg$/i;
		}

		config.module.rules.push({
			test: /\.svg$/i,
			use: [{ loader: '@svgr/webpack', options: svgrOptions }],
		});
		return config;
	},

};

export default nextConfig;
