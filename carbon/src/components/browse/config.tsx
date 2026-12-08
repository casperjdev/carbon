import { ModelListConfig } from '../global/ModelChunk';
import { BrowseCardTemplate } from './BrowseCardTemplate';
import { BrowseYearSelector } from './BrowseYearSelector';
import { loadMoreBrowse } from '@/actions/loader';

export const browseConfig: ModelListConfig = {
	CardTemplate: BrowseCardTemplate,
	MenuTemplate: BrowseYearSelector,
	chunkSize: 3,
	pageSize: 15,
	loadMore: loadMoreBrowse,
};
