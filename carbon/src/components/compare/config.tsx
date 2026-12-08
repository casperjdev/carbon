import { loadMoreCompare } from '@/actions/loader';
import { ModelListConfig } from '../global/ModelChunk';
import { CompareCardTemplate } from './CompareCardTemplate';
import { CompareYearSelector } from './CompareYearSelector';

export const compareConfig: ModelListConfig = {
	CardTemplate: CompareCardTemplate,
	MenuTemplate: CompareYearSelector,
	chunkSize: 3,
	pageSize: 15,
	loadMore: loadMoreCompare,
};
