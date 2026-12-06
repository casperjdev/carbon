import Image from 'next/image';
import { TemplateProps } from '../global/ModelCard';

export const CompareCardTemplate = ({ item, imageUrl }: TemplateProps) => {
	return (
		<>
			<div className='flex justify-center items-center absolute -z-10 inset-0 max-md:size-full w-1/2'>
				<Image
					src={imageUrl}
					width={512}
					height={512}
					alt={`${item.makeKey}-${item.modelKey}-image`}
					className='w-full h-full object-contain object-center'
				/>
			</div>
			<div className='p-2 h-full w-max ml-auto text-end bg-linear-90 from-0% from-transparent to-100% to-zinc-50'>
				<h2 className='font-extralight md:text-3xl -mb-3'>{item.make}</h2>
				<h2 className='font-staatliches md:text-5xl text-3xl'>{item.model}</h2>
				<p className='text-zinc-600'>Latest release: {item.year}</p>
			</div>
		</>
	);
};
