import { ComponentProps } from 'react';

type ButtonProps = {
	variant?: 'solid' | 'clear';
	tone?: 'normal' | 'danger';
} & ComponentProps<'button'>;

export const Button = ({
	variant = 'solid',
	tone = 'normal',
	className,
	...props
}: ButtonProps) => {
	const styles = {
		solid: {
			normal: 'bg-zinc-800 text-zinc-50 not-disabled:hover:bg-zinc-600',
			danger: 'bg-red-800 text-zinc-50 not-disabled:hover:bg-red-600',
		},
		clear: {
			normal:
				'bg-transparent border-zinc-800 border text-zinc-800 not-disabled:hover:bg-zinc-600/10',
			danger: 'bg-transparent border-red-800 border text-red-800 not-disabled:hover:bg-red-600/10',
		},
	};

	return (
		<button
			className={`not-disabled:cursor-pointer disabled:opacity-50 w-max rounded-md px-3 py-1 transition-colors duration-200 ease-in-out ${styles[variant][tone]} ${className}`}
			{...props}>
			{props.children}
		</button>
	);
};
