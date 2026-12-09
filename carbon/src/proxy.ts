import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from './utils/supabase/server';

const AUTH_ONLY_PREFIXES = ['/home', '/account']; // protected
const GUEST_ONLY = ['/']; // signed-in users get bounced

export async function proxy(request: NextRequest) {
	let response = NextResponse.next({ request });

	const supabase = await createClient();

	const { data } = await supabase.auth.getClaims();
	const isAuthed = !!data?.claims;
	const { pathname } = request.nextUrl;

	const redirectTo = (path: string) => {
		const res = NextResponse.redirect(new URL(path, request.url));
		// keep any refreshed auth cookies
		response.cookies.getAll().forEach((c) => res.cookies.set(c));
		return res;
	};

	if (!isAuthed && AUTH_ONLY_PREFIXES.some((p) => pathname.startsWith(p))) {
		return redirectTo('/login');
	}
	if (isAuthed && GUEST_ONLY.includes(pathname)) {
		return redirectTo('/home');
	}

	return response;
}

export const config = {
	matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
