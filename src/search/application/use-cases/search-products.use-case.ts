import { Inject, Injectable } from '@nestjs/common';
import { SEARCH_INDEX, SearchIndexPort } from '../../domain/ports/search-index.port';
import { SearchProductsQuery, SearchProductsResult } from '../../domain/search-types';

@Injectable()
export class SearchProductsUseCase {
  constructor(@Inject(SEARCH_INDEX) private readonly searchIndex: SearchIndexPort) {}

  execute(query: SearchProductsQuery): Promise<SearchProductsResult> {
    return this.searchIndex.search({
      ...query,
      sort: query.sort ?? 'relevance',
      page: Math.max(query.page ?? 1, 1),
      pageSize: Math.min(Math.max(query.pageSize ?? 20, 1), 100)
    });
  }
}
