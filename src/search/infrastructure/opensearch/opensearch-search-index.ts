import { Injectable, OnModuleInit } from '@nestjs/common';
import { Client } from '@opensearch-project/opensearch';
import { SEARCH_INDEX, SearchIndexPort } from '../../domain/ports/search-index.port';
import { ListingSearchDocument, ListingSearchStatus, SearchProductsQuery, SearchProductsResult } from '../../domain/search-types';

@Injectable()
export class OpenSearchSearchIndex implements SearchIndexPort, OnModuleInit {
  private readonly client = new Client({
    node: process.env.OPENSEARCH_URL ?? 'http://localhost:9200'
  });
  private readonly prefix = process.env.OPENSEARCH_INDEX_PREFIX ?? 'ecommerce';
  private readonly listingIndex = `${this.prefix}_listing_search_documents`;
  private readonly termsIndex = `${this.prefix}_autocomplete_terms`;

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureIndexes();
    } catch (error) {
      console.warn('[search-service] OpenSearch indexes were not initialized yet', error);
    }
  }

  async upsertDocument(document: ListingSearchDocument): Promise<ListingSearchDocument> {
    await this.client.index({
      index: this.listingIndex,
      id: document.listingId,
      body: document
    });

    await this.upsertAutocompleteTerms(document);
    return document;
  }

  async removeListing(listingId: string): Promise<void> {
    try {
      await this.client.delete({ index: this.listingIndex, id: listingId });
    } catch (error) {
      if (!this.isNotFound(error)) throw error;
    }
  }

  updateListingStatus(listingId: string, status: ListingSearchStatus): Promise<void> {
    return this.partialUpdate(listingId, { status, updatedAt: new Date().toISOString() });
  }

  updateStock(input: { listingId: string; inStock: boolean }): Promise<void> {
    return this.partialUpdate(input.listingId, { inStock: input.inStock, updatedAt: new Date().toISOString() });
  }

  updateRating(input: { listingId: string; ratingAverage: number; ratingCount: number }): Promise<void> {
    return this.partialUpdate(input.listingId, {
      ratingAverage: input.ratingAverage,
      ratingCount: input.ratingCount,
      updatedAt: new Date().toISOString()
    });
  }

  updatePrice(input: { listingId: string; priceMinCents: number; priceMaxCents?: number; currency?: string }): Promise<void> {
    return this.partialUpdate(input.listingId, {
      priceMinCents: input.priceMinCents,
      priceMaxCents: input.priceMaxCents ?? input.priceMinCents,
      currency: input.currency,
      updatedAt: new Date().toISOString()
    });
  }

  async search(query: SearchProductsQuery): Promise<SearchProductsResult> {
    const body = this.toSearchBody(query);
    const response = (await this.client.search({
      index: this.listingIndex,
      body
    })) as any;

    const result = response.body ?? response;
    const hits = result.hits?.hits ?? [];
    const total = typeof result.hits?.total === 'number' ? result.hits.total : result.hits?.total?.value ?? 0;

    return {
      items: hits.map((hit: any) => ({ ...(hit._source as ListingSearchDocument), score: hit._score })),
      total,
      page: query.page,
      pageSize: query.pageSize,
      facets: result.aggregations ?? {}
    };
  }

  async autocomplete(term: string, limit: number): Promise<string[]> {
    if (!term) return [];

    const response = (await this.client.search({
      index: this.termsIndex,
      body: {
        size: limit,
        query: {
          prefix: {
            term: term.toLowerCase()
          }
        },
        sort: [{ weight: { order: 'desc' } }]
      }
    })) as any;

    const result = response.body ?? response;
    return (result.hits?.hits ?? []).map((hit: any) => String(hit._source.term));
  }

  suggestions(term: string, limit: number): Promise<string[]> {
    return this.autocomplete(term, limit);
  }

  private async ensureIndexes(): Promise<void> {
    await this.ensureListingIndex();
    await this.ensureTermsIndex();
  }

  private async ensureListingIndex(): Promise<void> {
    if (await this.indexExists(this.listingIndex)) return;

    await this.client.indices.create({
      index: this.listingIndex,
      body: {
        mappings: {
          dynamic: true,
          properties: {
            listingId: { type: 'keyword' },
            title: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            description: { type: 'text' },
            brand: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            categoryId: { type: 'keyword' },
            categoryName: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            sellerId: { type: 'keyword' },
            sellerName: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            status: { type: 'keyword' },
            priceMinCents: { type: 'integer' },
            priceMaxCents: { type: 'integer' },
            currency: { type: 'keyword' },
            ratingAverage: { type: 'float' },
            ratingCount: { type: 'integer' },
            inStock: { type: 'boolean' },
            freeShipping: { type: 'boolean' },
            bestSellerScore: { type: 'float' },
            publishedAt: { type: 'date' },
            updatedAt: { type: 'date' },
            attributes: { type: 'object', dynamic: true }
          }
        }
      }
    });
  }

  private async ensureTermsIndex(): Promise<void> {
    if (await this.indexExists(this.termsIndex)) return;

    await this.client.indices.create({
      index: this.termsIndex,
      body: {
        mappings: {
          properties: {
            term: { type: 'keyword' },
            weight: { type: 'integer' },
            updatedAt: { type: 'date' }
          }
        }
      }
    });
  }

  private async indexExists(index: string): Promise<boolean> {
    const response = (await this.client.indices.exists({ index })) as any;
    return typeof response.body === 'boolean' ? response.body : Boolean(response);
  }

  private async partialUpdate(listingId: string, doc: Record<string, unknown>): Promise<void> {
    try {
      await this.client.update({
        index: this.listingIndex,
        id: listingId,
        body: { doc }
      });
    } catch (error) {
      if (!this.isNotFound(error)) throw error;
    }
  }

  private toSearchBody(query: SearchProductsQuery): Record<string, unknown> {
    const filter: Record<string, unknown>[] = [{ term: { status: 'PUBLISHED' } }];

    if (query.categoryId) filter.push({ term: { categoryId: query.categoryId } });
    if (query.sellerId) filter.push({ term: { sellerId: query.sellerId } });
    if (query.inStock !== undefined) filter.push({ term: { inStock: query.inStock } });
    if (query.freeShipping !== undefined) filter.push({ term: { freeShipping: query.freeShipping } });
    if (query.ratingMin !== undefined) filter.push({ range: { ratingAverage: { gte: query.ratingMin } } });
    if (query.minPriceCents !== undefined || query.maxPriceCents !== undefined) {
      filter.push({
        range: {
          priceMinCents: {
            gte: query.minPriceCents,
            lte: query.maxPriceCents
          }
        }
      });
    }

    for (const [key, value] of Object.entries(query.attributes ?? {})) {
      filter.push({ term: { [`attributes.${key}.keyword`]: value } });
    }

    return {
      from: (query.page - 1) * query.pageSize,
      size: query.pageSize,
      query: {
        bool: {
          must: query.q
            ? [
                {
                  multi_match: {
                    query: query.q,
                    fields: ['title^4', 'brand^3', 'categoryName^2', 'description', 'sellerName']
                  }
                }
              ]
            : [{ match_all: {} }],
          filter
        }
      },
      sort: this.sort(query.sort),
      aggs: {
        categories: { terms: { field: 'categoryId', size: 20 } },
        sellers: { terms: { field: 'sellerId', size: 20 } },
        price: { stats: { field: 'priceMinCents' } },
        rating: { stats: { field: 'ratingAverage' } },
        stock: { terms: { field: 'inStock' } },
        freeShipping: { terms: { field: 'freeShipping' } }
      }
    };
  }

  private sort(sort: SearchProductsQuery['sort']): Record<string, unknown>[] {
    const sorts: Record<SearchProductsQuery['sort'], Record<string, unknown>[]> = {
      relevance: [{ _score: { order: 'desc' } }, { updatedAt: { order: 'desc' } }],
      price_asc: [{ priceMinCents: { order: 'asc', missing: '_last' } }],
      price_desc: [{ priceMinCents: { order: 'desc', missing: '_last' } }],
      rating_desc: [{ ratingAverage: { order: 'desc', missing: '_last' } }],
      newest: [{ publishedAt: { order: 'desc', missing: '_last' } }],
      best_seller: [{ bestSellerScore: { order: 'desc', missing: '_last' } }]
    };

    return sorts[sort];
  }

  private async upsertAutocompleteTerms(document: ListingSearchDocument): Promise<void> {
    const terms = new Set(
      [document.title, document.brand, document.categoryName]
        .filter((value): value is string => Boolean(value))
        .flatMap((value) => value.toLowerCase().split(/\s+/))
        .map((value) => value.replace(/[^a-z0-9-]/g, ''))
        .filter((value) => value.length >= 2)
    );

    for (const term of terms) {
      await this.client.index({
        index: this.termsIndex,
        id: term,
        body: { term, weight: 1, updatedAt: new Date().toISOString() }
      });
    }
  }

  private isNotFound(error: unknown): boolean {
    return Boolean(error && typeof error === 'object' && 'statusCode' in error && (error as { statusCode?: number }).statusCode === 404);
  }
}

export const searchIndexProvider = {
  provide: SEARCH_INDEX,
  useClass: OpenSearchSearchIndex
};
