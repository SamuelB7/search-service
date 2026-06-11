import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SearchProductsUseCase } from '../../application/use-cases/search-products.use-case';
import { SearchSuggestionsUseCase } from '../../application/use-cases/search-suggestions.use-case';
import { TrackProductViewUseCase } from '../../application/use-cases/track-product-view.use-case';
import { UpsertListingDocumentUseCase } from '../../application/use-cases/upsert-listing-document.use-case';
import { SEARCH_INDEX, SearchIndexPort } from '../../domain/ports/search-index.port';
import { SearchProductsQuery, SearchSort } from '../../domain/search-types';
import { ListingSearchDocumentDto, ProductViewDto, SearchProductsQueryDto, TermQueryDto } from './dtos/search.dto';
import { InternalTokenGuard } from './internal-token.guard';
import { mapSearchError } from './search-error.mapper';
import { Inject } from '@nestjs/common';

@ApiTags('search')
@Controller()
export class SearchController {
  constructor(
    private readonly searchProductsUseCase: SearchProductsUseCase,
    private readonly searchSuggestionsUseCase: SearchSuggestionsUseCase,
    private readonly trackProductViewUseCase: TrackProductViewUseCase,
    private readonly upsertListingDocumentUseCase: UpsertListingDocumentUseCase,
    @Inject(SEARCH_INDEX) private readonly searchIndex: SearchIndexPort
  ) {}

  @ApiOperation({ summary: 'Search products by keyword, filters, and sort' })
  @Get('search/products')
  searchProducts(@Query() query: SearchProductsQueryDto) {
    return this.handle(this.searchProductsUseCase.execute(this.toSearchQuery(query)));
  }

  @ApiOperation({ summary: 'Browse products by category' })
  @Get('search/categories/:categoryId/products')
  browseCategory(@Param('categoryId') categoryId: string, @Query() query: SearchProductsQueryDto) {
    return this.handle(this.searchProductsUseCase.execute(this.toSearchQuery({ ...query, categoryId })));
  }

  @ApiOperation({ summary: 'Autocomplete search terms' })
  @Get('search/autocomplete')
  autocomplete(@Query() query: TermQueryDto) {
    return this.handle(this.searchSuggestionsUseCase.autocomplete(query.term, query.limit ?? 10));
  }

  @ApiOperation({ summary: 'Return search suggestions' })
  @Get('search/suggestions')
  suggestions(@Query() query: TermQueryDto) {
    return this.handle(this.searchSuggestionsUseCase.suggestions(query.term, query.limit ?? 10));
  }

  @ApiOperation({ summary: 'Track product view and publish recommendation event' })
  @ApiBody({ type: ProductViewDto })
  @Post('search/product-views')
  trackProductView(@Body() dto: ProductViewDto) {
    return this.handle(this.trackProductViewUseCase.execute(dto));
  }

  @ApiOperation({ summary: 'Upsert full listing search document' })
  @ApiHeader({ name: 'x-internal-token' })
  @ApiBody({ type: ListingSearchDocumentDto })
  @UseGuards(InternalTokenGuard)
  @Post('internal/search/listings/upsert')
  upsertListing(@Body() dto: ListingSearchDocumentDto) {
    return this.handle(this.upsertListingDocumentUseCase.execute({ ...dto, status: dto.status ?? 'PUBLISHED', attributes: dto.attributes ?? {} }));
  }

  @ApiOperation({ summary: 'Remove listing from search index' })
  @ApiHeader({ name: 'x-internal-token' })
  @UseGuards(InternalTokenGuard)
  @Delete('internal/search/listings/:listingId')
  removeListing(@Param('listingId') listingId: string) {
    return this.handle(this.searchIndex.removeListing(listingId).then(() => ({ removed: true })));
  }

  private toSearchQuery(query: SearchProductsQueryDto): SearchProductsQuery {
    return {
      q: query.q,
      categoryId: query.categoryId,
      sellerId: query.sellerId,
      minPriceCents: query.minPriceCents,
      maxPriceCents: query.maxPriceCents,
      ratingMin: query.ratingMin,
      inStock: this.toBoolean(query.inStock),
      freeShipping: this.toBoolean(query.freeShipping),
      attributes: this.toAttributes(query.attributes),
      sort: (query.sort ?? 'relevance') as SearchSort,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20
    };
  }

  private toBoolean(value: string | undefined): boolean | undefined {
    if (value === undefined) return undefined;
    return value === 'true';
  }

  private toAttributes(value: string | undefined): Record<string, string> | undefined {
    if (!value) return undefined;

    try {
      const parsed = JSON.parse(value) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
      return Object.fromEntries(Object.entries(parsed).map(([key, item]) => [key, String(item)]));
    } catch {
      return undefined;
    }
  }

  private async handle<T>(promise: Promise<T>): Promise<T> {
    try {
      return await promise;
    } catch (error) {
      mapSearchError(error);
    }
  }
}
