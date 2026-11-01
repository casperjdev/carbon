export const normalizeName = (s: unknown) =>
	String(s ?? '')
		.replace(/\([^)]*\)/g, '')
		.replace(/\s+/g, '')
		.toLowerCase();

export const asArray = (v: unknown): string[] =>
	Array.isArray(v) ? v.map(String) : v == null || v === '' ? [] : [String(v)];

export const has = (list: (string | number)[] | undefined, value: string | number) =>
	list?.some((v) => String(v).toLowerCase() === String(value).toLowerCase()) ?? false;
