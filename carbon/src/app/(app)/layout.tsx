import { Footer } from '@/components/ui/footer/Footer';
import { Navbar } from '@/components/ui/navbar/Navbar';
import { ReactNode } from 'react';

export default function AppLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<Navbar />
			{children}
			<Footer />
		</>
	);
}
