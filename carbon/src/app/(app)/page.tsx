import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { signOut } from '@/lib/auth';

export default function Home() {
	return (
		<div>
			<h1>carbon</h1>
			<Button className='mt-64' onClick={signOut}>
				Sign Out (debug)
			</Button>
		</div>
	);
}
