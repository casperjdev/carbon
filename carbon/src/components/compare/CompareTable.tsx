import { specGroups } from '@/constants';
import { Picked } from '@/stores/compare';
import { MotorcycleSpecs } from '@/types/vehicles';
import { clean } from '@/utils';

type CompareTableProps = {
	picked: Picked[];
	specs: Record<string, MotorcycleSpecs>;
};

export const CompareTable = ({ picked, specs }: CompareTableProps) => {
	return (
		<div className='relative w-full flex flex-col items-center gap-12 px-4 py-12'>
			<div className='absolute inset-0 w-full h-full text-zinc-800 pattern-[45deg] mask-alpha mask-x-from-25% pointer-events-none opacity-50' />

			{specGroups.map((group) => {
				const rows = group.fields.map((field) => {
					const [a, b] = picked.map((p) => clean(specs?.[p.id]?.[field.key]));
					return { ...field, a, b, differs: a !== b };
				});

				if (rows.every((r) => !r.a && !r.b)) return null;

				return (
					<section key={group.title} className='relative w-full max-w-5xl'>
						<h2 className='font-extralight md:text-5xl text-3xl uppercase mb-4 text-center'>
							{group.title}
						</h2>

						<div>
							{rows.map((r) => (
								<div
									key={r.key}
									className='grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 gap-y-1 py-2 max-md:grid-cols-2'>
									<span className='font-staatliches text-zinc-600 text-center md:order-2 max-md:col-span-2 max-md:order-first'>
										{r.label}
									</span>

									<Value value={r.a} strong={r.differs} align='right' className='md:order-1' />
									<Value value={r.b} strong={r.differs} align='left' className='md:order-3' />
								</div>
							))}
						</div>
					</section>
				);
			})}
		</div>
	);
};

function Value({
	value,
	strong,
	align,
	className = '',
}: {
	value: string | null;
	strong: boolean;
	align: 'left' | 'right';
	className?: string;
}) {
	return (
		<span
			className={`font-inter ${align === 'right' ? 'md:text-right' : 'md:text-left'} ${
				value ? (strong ? 'text-zinc-800 font-bold' : 'text-zinc-600') : 'text-zinc-400'
			} ${className}`}>
			{value ?? '—'}
		</span>
	);
}
