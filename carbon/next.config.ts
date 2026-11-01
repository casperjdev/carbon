import type { NextConfig } from 'next';

const svgrOptions = {
	icon: true, // sets width/height to 1em so size follows font-size or className
	svgoConfig: {
		plugins: [
			{
				name: 'preset-default',
				params: { overrides: { removeViewBox: false } }, // keep your square viewBox
			},
		],
	},
};

const nextConfig: NextConfig = {
	/* config options here */
	reactCompiler: true,
	turbopack: {
		rules: {
			'*.svg': {
				loaders: [{ loader: '@svgr/webpack', options: svgrOptions }],
				as: '*.js',
			},
		},
	},
	webpack(config) {
		// stop Next's default file loader from handling .svg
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
