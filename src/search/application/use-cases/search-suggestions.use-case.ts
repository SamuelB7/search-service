import { Inject, Injectable } from '@nestjs/common';
import { SEARCH_INDEX, SearchIndexPort } from '../../domain/ports/search-index.port';

@Injectable()
export class SearchSuggestionsUseCase {
  constructor(@Inject(SEARCH_INDEX) private readonly searchIndex: SearchIndexPort) {}

  autocomplete(term: string, limit = 10): Promise<string[]> {
    return this.searchIndex.autocomplete(term, limit);
  }

  suggestions(term: string, limit = 10): Promise<string[]> {
    return this.searchIndex.suggestions(term, limit);
  }
}
