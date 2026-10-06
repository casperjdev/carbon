import type { Metadata } from 'next';
import { Geist, Geist_Mono, Inter, Staatliches } from 'next/font/google';
import './globals.css';

const inter = Inter({
	variable: '--font-inter',
	subsets: ['latin'],
});

const staatliches = Staatliches({
	variable: '--font-staatliches',
	subsets: ['latin'],
	weight: '400',
});

export const metadata: Metadata = {
	title: 'CARBON',
	description: 'News and data about motorcycles around the world.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html
			lang='en'
			className={`${inter.variable} ${staatliches.variable} font-inter h-full antialiased`}>
			<body className='min-h-full flex flex-col'>{children}</body>
		</html>
	);
}
