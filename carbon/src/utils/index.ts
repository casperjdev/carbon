export const normalizeName = (s: unknown) =>
	String(s ?? '')
		.replace(/\([^)]*\)/g, '')
		.replace(/\s+/g, '')
		.toLowerCase();

export const prettifyName = (s: unknown) => {
	const filtered = String(s ?? '')
		.replace('_', ' ')
		.replace('-', ' ')
		.trim();

	return filtered.charAt(0).toUpperCase() + filtered.slice(1);
};

export const clean = (v: unknown): string | null => {
	if (v === null || v === undefined) return null;
	const s = String(v).trim();
	return s === '' ? null : s;
};

export const asArray = (v: unknown): string[] =>
	Array.isArray(v) ? v.map(String) : v == null || v === '' ? [] : [String(v)];

export const toArray = (value: string | string[] | undefined): string[] =>
	value === undefined ? [] : Array.isArray(value) ? value : [value];

export const has = (list: (string | number)[] | undefined, value: string | number) =>
	list?.some((v) => String(v).toLowerCase() === String(value).toLowerCase()) ?? false;
