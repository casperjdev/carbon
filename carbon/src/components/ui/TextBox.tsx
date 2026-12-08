import { ComponentProps } from 'react';

type TextBoxProps = {
	state?: 'normal' | 'success' | 'error';
} & ComponentProps<'input'>;

export const TextBox = ({ state = 'normal', className, ...props }: TextBoxProps) => {
	const styles = {
		normal: 'to-zinc-800/20 border-zinc-800',
		success: 'to-emerald-800/20 border-emerald-800',
		error: 'to-red-800/20 border-red-800',
	};

	return (
		<input
			{...props}
			className={`${className} w-full px-3 py-1 outline-none border-b bg-linear-180 from-0% from-transparent to-100% ${styles[state]} transition-colors duration-200 ease-in-out`}
		/>
	);
};
