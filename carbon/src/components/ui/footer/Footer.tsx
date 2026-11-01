import { footerMenus } from '@/constants';
import { Logo } from '../Logo';
import { FooterItem } from './FooterItem';

export const Footer = () => {
	return (
		<footer
			className='w-svw px-8 py-8 bg-zinc-800 text-zinc-50 
      '>
			<div
				className='w-full max-w-7xl mx-auto 
        lg:flex lg:flex-row 
        md:grid md:grid-cols-2 md:grid-rows-2 gap-8
        flex flex-col'>
				<div className='lg:flex-1 md:w-full flex-1'>
					<span className='w-max flex flex-row justify-center items-center gap-2'>
						<Logo size={48} />
						<span className='font-staatliches text-5xl'>carbon</span>
					</span>
				</div>
				{footerMenus.map((menu) => (
					<div className='lg:flex-1 md:w-full flex-1 flex-col flex' key={menu.title}>
						<h1 className='font-bold text-xl'>{menu.title}</h1>
						{menu.items.map((i) => (
							<FooterItem key={`${menu.title}-${i.label}`} href={i.href || undefined}>
								{i.label}
							</FooterItem>
						))}
					</div>
				))}
			</div>
		</footer>
	);
};
