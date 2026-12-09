import z from 'zod';

export const registerSchema = z.object({
	username: z
		.string()
		.nonempty('Required')
		.min(3, 'Username too short. (min. 3)')
		.max(32, 'Username too long. (max. 32)'),
	email: z
		.string()
		.nonempty('Required')
		.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'),
	password: z
		.string()
		.nonempty('Required')
		.refine(
			(password) =>
				password.length >= 8 &&
				/[A-Z]/.test(password) &&
				/[a-z]/.test(password) &&
				/[0-9]/.test(password) &&
				/[^A-Za-z0-9]/.test(password),
			{
				message: 'Password too weak',
			},
		),
});

export const loginSchema = z.object({
	email: z.string().nonempty('Required'),
	password: z.string().nonempty('Required'),
});

export const updateSchema = z.object({
	username: z
		.string()
		.nonempty('Required')
		.min(3, 'Username too short. (min. 3)')
		.max(32, 'Username too long. (max. 32)'),
	email: z
		.string()
		.nonempty('Required')
		.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'),
});

export const feedSchema = z.object({
	preferences_brand: z.array(z.string()),
	preferences_type: z.array(z.string()),
});
