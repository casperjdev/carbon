import { Menu } from 'lucide-react';

export const Sidebar = () => {
	return (
		<>
			<Menu size={32} className='cursor-pointer' />
			<aside className='fixed inset-0 pointer-events-none'></aside>
		</>
	);
};
