declare module '*.svg' {
	import type { FC, SVGProps } from 'react';
	const Component: FC<SVGProps<SVGElement>>;
	export default Component;
}
