export type MotorcycleRef = { makeKey: string; modelKey: string; year: number };

export type MotorcycleSpecs = Record<string, unknown> & {
	type?: string;
	year?: number | string;
};

export type Card = {
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
	year: number; // newest matching year
	type: string;
	years: number[];
};

export type MotorcycleDetails = {
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
	year: number;
	specs: MotorcycleSpecs;
	years: number[];
};

export type ChunkResult = { items: Card[]; nextCursor: number; done: boolean };

export type MakeEntry = { make_key: string; make: string; models: number };
export type TypeEntry = { type: string; models: number };
export type YearEntry = { year: number; models: number };
