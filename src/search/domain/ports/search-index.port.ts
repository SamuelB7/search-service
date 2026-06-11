import { ListingSearchDocument, ListingSearchStatus, SearchProductsQuery, SearchProductsResult } from '../search-types';

export const SEARCH_INDEX = Symbol('SEARCH_INDEX');

export interface SearchIndexPort {
  upsertDocument(document: ListingSearchDocument): Promise<ListingSearchDocument>;
  removeListing(listingId: string): Promise<void>;
  updateListingStatus(listingId: string, status: ListingSearchStatus): Promise<void>;
  updateStock(input: { listingId: string; inStock: boolean }): Promise<void>;
  updateRating(input: { listingId: string; ratingAverage: number; ratingCount: number }): Promise<void>;
  updatePrice(input: { listingId: string; priceMinCents: number; priceMaxCents?: number; currency?: string }): Promise<void>;
  search(query: SearchProductsQuery): Promise<SearchProductsResult>;
  autocomplete(term: string, limit: number): Promise<string[]>;
  suggestions(term: string, limit: number): Promise<string[]>;
}
