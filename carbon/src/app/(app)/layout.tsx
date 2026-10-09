import { Navbar } from '@/components/ui/Navbar';
import { ReactNode } from 'react';

export default function AppLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<Navbar />
			{children}
		</>
	);
}
