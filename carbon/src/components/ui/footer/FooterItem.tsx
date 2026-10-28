import Link from 'next/link';
import { ComponentProps } from 'react';

export const FooterItem = ({ children, href }: ComponentProps<'a'>) => {
	const className = 'text-neutral-200 transition-all duration-200 ease-in-out';

	return (
		<>
			{href ? (
				<Link href={href} className={`hover:font-bold ${className}`}>
					{children}
				</Link>
			) : (
				<span className={`font-bold ${className}`}>{children}</span>
			)}
		</>
	);
};
