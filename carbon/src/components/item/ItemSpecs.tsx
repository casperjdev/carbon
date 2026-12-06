import { specGroups } from '@/constants';
import { MotorcycleSpecs } from '@/types/vehicles';
import { clean } from '@/utils';

export const ItemSpecs = ({ specs }: { specs: MotorcycleSpecs }) => {
	return (
		<div className='relative w-full flex flex-col items-center gap-12 px-4 py-12'>
			<div className='absolute inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />

			{specGroups.map((group) => {
				const rows = group.fields.map((field) => ({
					...field,
					value: clean(specs?.[field.key]),
				}));

				if (rows.every((r) => !r.value)) return null;

				return (
					<section key={group.title} className='relative w-full max-w-3xl'>
						<h2 className='font-extralight md:text-5xl text-3xl uppercase mb-4'>{group.title}</h2>

						<dl>
							{rows.map((r) => (
								<div
									key={r.key}
									className='grid grid-cols-[10rem_1fr] max-sm:grid-cols-1 items-baseline gap-x-6 gap-y-0.5 py-2'>
									<dt className='font-staatliches text-zinc-600'>{r.label}</dt>
									<dd
										className={`font-inter font-bold ${r.value ? 'text-zinc-800' : 'text-zinc-600'}`}>
										{r.value ?? '—'}
									</dd>
								</div>
							))}
						</dl>
					</section>
				);
			})}
		</div>
	);
};
