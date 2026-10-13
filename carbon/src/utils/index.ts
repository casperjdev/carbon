export const normalizeName = (s: unknown) =>
	String(s ?? '')
		.replace(/\([^)]*\)/g, '')
		.replace(/\s+/g, '')
		.toLowerCase();
