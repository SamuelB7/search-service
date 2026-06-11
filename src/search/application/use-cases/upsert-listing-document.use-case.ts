import { Inject, Injectable } from '@nestjs/common';
import { SEARCH_INDEX, SearchIndexPort } from '../../domain/ports/search-index.port';
import { ListingSearchDocument } from '../../domain/search-types';
import { searchError } from '../search.errors';

@Injectable()
export class UpsertListingDocumentUseCase {
  constructor(@Inject(SEARCH_INDEX) private readonly searchIndex: SearchIndexPort) {}

  execute(document: ListingSearchDocument): Promise<ListingSearchDocument> {
    if (!document.listingId || !document.title || !document.categoryId || !document.sellerId) {
      throw searchError('LISTING_DOCUMENT_INVALID', 'Listing search document requires listingId, title, categoryId, and sellerId.');
    }

    return this.searchIndex.upsertDocument({
      ...document,
      status: document.status ?? 'PUBLISHED',
      attributes: document.attributes ?? {},
      updatedAt: document.updatedAt ?? new Date().toISOString()
    });
  }
}
