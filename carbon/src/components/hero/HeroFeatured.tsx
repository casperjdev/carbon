'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, Parallax } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/autoplay';
import { featuredModels } from '@/constants';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const HeroFeatured = () => {
	return (
		<div>
			<Swiper
				className='h-full relative'
				spaceBetween={0}
				slidesPerView={1}
				modules={[Navigation, Pagination, Autoplay]}
				autoplay={{
					delay: 4000,
					disableOnInteraction: false,
				}}
				loop
				speed={200}
				navigation
				pagination={{
					type: 'progressbar',
				}}>
				<h1 className='z-30 text-zinc-50 font-staatliches absolute top-0 left-0 xl:leading-52 md:leading-27 leading-13 xl:text-[16rem] md:text-[8rem] text-[4rem] opacity-50 w-full'>
					FEATURED
				</h1>
				{featuredModels.map((m) => (
					<SwiperSlide className={`min-h-[calc(100svh-4rem)] relative`}>
						<div className='absolute inset-0 w-full h-full bg-linear-180 from-0% from-transparent to-100% to-zinc-800/90'></div>
						<Image
							src={`/pictures/art/${m.src}.png`}
							fill
							alt={m.src}
							className='object-cover object-center -z-10'
						/>
						<h1 className='absolute bottom-0 right-0 font-extralight md:text-5xl text-3xl text-zinc-50'>
							<Link className='flex flex-row items-center' href={`/item/${m.href}`}>
								GO TO MODEL <ArrowRight size={32} />
							</Link>
						</h1>
					</SwiperSlide>
				))}
			</Swiper>
		</div>
	);
};
