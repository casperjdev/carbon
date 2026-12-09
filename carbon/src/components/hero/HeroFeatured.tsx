'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/autoplay';

export const HeroFeatured = () => {
	return (
		<div>
			<Swiper
				className='h-full'
				spaceBetween={50}
				slidesPerView={1}
				modules={[Navigation, Pagination, Autoplay]}
				autoplay={{
					delay: 4000,
				}}
				navigation
				pagination={{
					type: 'progressbar',
				}}>
				<SwiperSlide className='min-h-[calc(100svh-4rem)]'>Slide 1</SwiperSlide>
				<SwiperSlide className='min-h-[calc(100svh-4rem)]'>Slide 2</SwiperSlide>
				<SwiperSlide className='min-h-[calc(100svh-4rem)]'>Slide 3</SwiperSlide>
				<SwiperSlide className='min-h-[calc(100svh-4rem)]'>Slide 4</SwiperSlide>
			</Swiper>
		</div>
	);
};
