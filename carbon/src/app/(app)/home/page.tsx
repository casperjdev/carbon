import { requireUser } from '@/lib/auth';

export default async function Page() {
	const user = await requireUser();

	return <h1>home</h1>;
}
