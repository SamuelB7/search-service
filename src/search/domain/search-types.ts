export type ListingSearchStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'PAUSED' | 'ARCHIVED' | 'BLOCKED' | 'REJECTED';
export type SearchSort = 'relevance' | 'price_asc' | 'price_desc' | 'rating_desc' | 'newest' | 'best_seller';

export type ListingSearchDocument = {
  listingId: string;
  title: string;
  description: string;
  brand?: string;
  categoryId: string;
  categoryName?: string;
  sellerId: string;
  sellerName?: string;
  status: ListingSearchStatus;
  attributes: Record<string, unknown>;
  priceMinCents?: number;
  priceMaxCents?: number;
  currency?: string;
  ratingAverage?: number;
  ratingCount?: number;
  inStock?: boolean;
  freeShipping?: boolean;
  bestSellerScore?: number;
  mediaUrls?: string[];
  publishedAt?: string;
  updatedAt?: string;
};

export type SearchProductsQuery = {
  q?: string;
  categoryId?: string;
  sellerId?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  ratingMin?: number;
  inStock?: boolean;
  freeShipping?: boolean;
  attributes?: Record<string, string>;
  sort: SearchSort;
  page: number;
  pageSize: number;
};

export type SearchHit = ListingSearchDocument & {
  score?: number;
};

export type SearchProductsResult = {
  items: SearchHit[];
  total: number;
  page: number;
  pageSize: number;
  facets: Record<string, unknown>;
};
