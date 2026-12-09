import { ModelListConfig } from '../global/ModelChunk';
import { BrowseCardTemplate } from '../browse/BrowseCardTemplate';
import { BrowseYearSelector } from '../browse/BrowseYearSelector';

export const homeConfig: ModelListConfig = {
	CardTemplate: BrowseCardTemplate,
	MenuTemplate: BrowseYearSelector,
	chunkSize: 3,
	pageSize: 9,
};
