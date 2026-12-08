'use client';

import { useState } from 'react';
import { Button } from '../ui/Button';
import { UserPreferences } from '@/types/user';
import equal from 'fast-deep-equal';

type AccountPreferencesProps = {
	preferences: UserPreferences;
	makes: string[];
	types: string[];
};

// tutej wystarczy podpiąć updatePreferences z /actions/user.ts do formularza
// mozesz zrobic schema w zod ktore zgadzaloby sie z typem UserPreferences i formularz dziala doslownie tak samo jak inne formularze na stronie
// w /actions/user.ts jest updatePreferences
// ponizej jest placeholder na sztywno z useState() jak to ma wygladac

export const AccountPreferences = ({ preferences, makes, types }: AccountPreferencesProps) => {
	const oldPrefs = preferences;

	const [newPrefs, setNewPrefs] = useState<UserPreferences>(oldPrefs);

	const toggleBrand = (brand: string) => {
		setNewPrefs((prev) => ({
			...prev,
			preferences_brand: prev.preferences_brand.includes(brand)
				? prev.preferences_brand.filter((b) => b !== brand)
				: [...prev.preferences_brand, brand],
		}));
	};

	const toggleType = (type: string) => {
		setNewPrefs((prev) => ({
			...prev,
			preferences_type: prev.preferences_type.includes(type)
				? prev.preferences_type.filter((t) => t !== type)
				: [...prev.preferences_type, type],
		}));
	};

	const isSame = equal(newPrefs, preferences);

	return (
		<form action='' className='flex-1 flex flex-col gap-8'>
			<div>
				<div className='flex flex-row gap-2 items-center'>
					<h2 className='font-extralight md:text-5xl text-3xl'>YOUR FEED</h2>
					<Button type='submit' disabled={isSame}>
						Save Changes
					</Button>
				</div>
				<h2 className='font-staatliches md:text-3xl  px-3 py-1'>BRANDS</h2>
				<div className='grid grid-cols-4 gap-2'>
					{makes.map((m) => (
						<button
							type='button'
							onClick={() => toggleBrand(m)}
							key={`${m}-picker`}
							className={`rounded-md ${!newPrefs.preferences_brand.includes(m) ? 'bg-neutral-200/50 hover:bg-zinc-50' : 'bg-zinc-800 text-zinc-50'} cursor-pointer transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border border-zinc-800`}>
							{m}
						</button>
					))}
				</div>
				<h2 className='font-staatliches md:text-3xl  px-3 py-1'>TYPES</h2>
				<div className='grid grid-cols-3 gap-2'>
					{types.map((m) => (
						<button
							type='button'
							onClick={() => toggleType(m)}
							key={`${m}-picker`}
							className={`rounded-md ${!newPrefs.preferences_type.includes(m) ? 'bg-neutral-200/50 hover:bg-zinc-50' : 'bg-zinc-800 text-zinc-50'} cursor-pointer transition-colors duration-200 ease-in-out px-3 py-1 grid place-items-center font-staatliches border border-zinc-800`}>
							{m}
						</button>
					))}
				</div>
			</div>
		</form>
	);
};
