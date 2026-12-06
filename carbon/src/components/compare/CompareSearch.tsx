'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useTransition, useRef, useEffect } from 'react';
import { TextBox } from '../ui/TextBox';
import { Filters } from '@/types/filters';

export const CompareSearch = ({ q }: Filters) => {
	const router = useRouter();
	const pathname = usePathname();
	const [, startTransition] = useTransition();
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => () => clearTimeout(timer.current), []);

	const submit = (form: HTMLFormElement) => {
		const params = new URLSearchParams();

		for (const [key, value] of new FormData(form)) {
			if (typeof value === 'string' && value.trim() !== '') params.append(key, value.trim());
		}

		const query = params.toString();

		startTransition(() => {
			router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
		});
	};

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				clearTimeout(timer.current);
				submit(e.currentTarget);
			}}
			onChange={(e) => {
				const form = e.currentTarget;
				const isText = e.target.type === 'search';

				clearTimeout(timer.current);

				if (isText) {
					timer.current = setTimeout(() => submit(form), 300);
				} else {
					submit(form);
				}
			}}
			className='lg:px-8 px-2 py-8'>
			<TextBox type='search' name='q' defaultValue={q} placeholder='Search models...' />
		</form>
	);
};
