'use client';

import { Button } from '../ui/Button';
import { UserPreferences } from '@/types/user';
import * as z from 'zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { feedSchema } from '@/lib/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { updatePreferences } from '@/actions/user';
import equal from 'fast-deep-equal';

type AccountPreferencesProps = {
	preferences: UserPreferences;
	makes: string[];
	types: string[];
};

type FeedForm = z.infer<typeof feedSchema>;
type ArrayField = 'preferences_brand' | 'preferences_type';

export const AccountPreferences = ({ preferences, makes, types }: AccountPreferencesProps) => {
	const { watch, setValue, handleSubmit, reset } = useForm<FeedForm>({
		mode: 'all',
		defaultValues: {
			preferences_brand: preferences.preferences_brand,
			preferences_type: preferences.preferences_type,
		},
		resolver: zodResolver(feedSchema),
	});

	const brands = watch('preferences_brand');
	const selectedTypes = watch('preferences_type');

	const isSame =
		equal(brands, preferences.preferences_brand) &&
		equal(selectedTypes, preferences.preferences_type);

	const toggle = (field: ArrayField, current: string[], item: string) => {
		setValue(
			field,
			current.includes(item) ? current.filter((v) => v !== item) : [...current, item],
			{ shouldValidate: true, shouldTouch: true },
		);
	};

	const onSubmit: SubmitHandler<FeedForm> = async (data) => {
		await updatePreferences(data.preferences_brand, data.preferences_type);
		reset(data);
	};

	const buttonClass = (selected: boolean) =>
		`rounded-md ${
			selected ? 'bg-zinc-800 text-zinc-50' : 'bg-neutral-200/50 hover:bg-zinc-50'
		} cursor-pointer transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border border-zinc-800`;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			autoComplete='off'
			className='flex-1 flex flex-col gap-8'>
			<div>
				<div className='flex flex-row gap-2 items-center'>
					<h2 className='font-extralight md:text-5xl text-3xl'>YOUR FEED</h2>
					<Button type='submit' disabled={isSame}>
						Save Changes
					</Button>
				</div>

				<h2 className='font-staatliches md:text-3xl px-3 py-1'>BRANDS</h2>
				<div className='grid md:grid-cols-3 grid-cols-2 gap-2'>
					{makes.map((m) => (
						<button
							type='button'
							key={`${m}-brand`}
							aria-pressed={brands.includes(m)}
							onClick={() => toggle('preferences_brand', brands, m)}
							className={buttonClass(brands.includes(m))}>
							{m}
						</button>
					))}
				</div>

				<h2 className='font-staatliches md:text-3xl px-3 py-1'>TYPES</h2>
				<div className='grid md:grid-cols-3 grid-cols-2 gap-2'>
					{types.map((t) => (
						<button
							type='button'
							key={`${t}-type`}
							aria-pressed={selectedTypes.includes(t)}
							onClick={() => toggle('preferences_type', selectedTypes, t)}
							className={buttonClass(selectedTypes.includes(t))}>
							{t}
						</button>
					))}
				</div>
			</div>
		</form>
	);
};
