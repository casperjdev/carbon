import { ModelListConfig } from '../global/ModelChunk';
import { CompareCardTemplate } from './CompareCardTemplate';
import { CompareYearSelector } from './CompareYearSelector';
import { loadMore } from './actions';

export const compareConfig: ModelListConfig = {
	CardTemplate: CompareCardTemplate,
	MenuTemplate: CompareYearSelector,
	chunkSize: 3,
	pageSize: 15,
	loadMore,
};
