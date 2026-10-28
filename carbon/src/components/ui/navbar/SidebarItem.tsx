import Link from 'next/link';
import { ComponentProps } from 'react';

export const SidebarItem = ({ onClick, children, href }: ComponentProps<'a'>) => {
	const className =
		'shrink-0 font-staatliches text-6xl leading-[0.75] overflow-hidden transition-[transform,translate,opacity] ease-in-out duration-100 hover:translate-x-4 hover:opacity-50 lg:px-16 px-4';

	return (
		<>
			{href ? (
				<Link href={href} onClick={onClick} className={className}>
					{children}
				</Link>
			) : (
				<span onClick={onClick} className={`cursor-pointer ${className}`}>
					{children}
				</span>
			)}
		</>
	);
};
