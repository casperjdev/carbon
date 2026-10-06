import { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<h1>app</h1>
			{children}
		</>
	);
}
