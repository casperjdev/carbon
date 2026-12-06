import { create } from 'zustand';
import { getCompareSpecs } from '@/components/compare/actions';
import { MotorcycleSpecs } from '@/types/vehicles';

export type Picked = {
	id: string; // makeKey_modelKey_year
	make: string;
	model: string;
	makeKey: string;
	modelKey: string;
	year: number;
	type: string;
	imageUrl: string | null;
};

type State = {
	picked: Picked[];
	specs: Record<string, MotorcycleSpecs>;
	seeded: boolean;
	seed: (picked: Picked[], specs: Record<string, MotorcycleSpecs>) => void;
	pick: (p: Picked) => void;
	remove: (id: string) => void;
};

export const useCompareStore = create<State>((set, get) => ({
	picked: [],
	specs: {},
	seeded: false,

	seed: (picked, specs) => set({ picked, specs, seeded: true }),

	pick: (p) => {
		console.log('pick', p.id);
		set((s) => ({ picked: [...s.picked.filter((x) => x.id !== p.id), p].slice(-2) }));

		// start fetching specs immediately; usually done before the second pick
		if (!get().specs[p.id]) {
			getCompareSpecs(p.makeKey, p.modelKey, p.year).then((specs) => {
				if (specs) set((s) => ({ specs: { ...s.specs, [p.id]: specs } }));
				else get().remove(p.id); // unknown bike: don't leave a dead slot
			});
		}
	},

	remove: (id) => set((s) => ({ picked: s.picked.filter((x) => x.id !== id) })),
}));
