import { Inject, Injectable } from '@nestjs/common';
import { SEARCH_INDEX, SearchIndexPort } from '../../domain/ports/search-index.port';
import { ListingSearchDocument, ListingSearchStatus } from '../../domain/search-types';

type EventPayload = Record<string, unknown>;

@Injectable()
export class SyncSearchIndexUseCase {
  constructor(@Inject(SEARCH_INDEX) private readonly searchIndex: SearchIndexPort) {}

  async upsertFromPayload(payload: unknown, fallbackStatus?: ListingSearchStatus): Promise<void> {
    const document = this.toDocument(payload, fallbackStatus);
    if (!document) return;
    await this.searchIndex.upsertDocument(document);
  }

  async statusFromPayload(payload: unknown, status: ListingSearchStatus): Promise<void> {
    const value = this.object(payload);
    const listingId = this.string(value?.listingId);
    if (!listingId) return;
    await this.searchIndex.updateListingStatus(listingId, status);
  }

  async stockFromPayload(payload: unknown): Promise<void> {
    const value = this.object(payload);
    const listingId = this.string(value?.listingId);
    const inStock = this.boolean(value?.inStock ?? value?.available);
    if (!listingId || inStock === undefined) return;
    await this.searchIndex.updateStock({ listingId, inStock });
  }

  async ratingFromPayload(payload: unknown): Promise<void> {
    const value = this.object(payload);
    const listingId = this.string(value?.listingId);
    const ratingAverage = this.number(value?.ratingAverage);
    const ratingCount = this.number(value?.ratingCount);
    if (!listingId || ratingAverage === undefined || ratingCount === undefined) return;
    await this.searchIndex.updateRating({ listingId, ratingAverage, ratingCount });
  }

  async priceFromPayload(payload: unknown): Promise<void> {
    const value = this.object(payload);
    const listingId = this.string(value?.listingId);
    const priceMinCents = this.number(value?.priceMinCents ?? value?.basePriceCents);
    if (!listingId || priceMinCents === undefined) return;
    await this.searchIndex.updatePrice({
      listingId,
      priceMinCents,
      priceMaxCents: this.number(value?.priceMaxCents),
      currency: this.string(value?.currency)
    });
  }

  private toDocument(payload: unknown, fallbackStatus?: ListingSearchStatus): ListingSearchDocument | null {
    const value = this.object(payload);
    if (!value) return null;

    const listingId = this.string(value.listingId);
    const title = this.string(value.title);
    const description = this.string(value.description);
    const categoryId = this.string(value.categoryId);
    const sellerId = this.string(value.sellerId);

    if (!listingId || !title || !description || !categoryId || !sellerId) {
      return null;
    }

    return {
      listingId,
      title,
      description,
      brand: this.string(value.brand),
      categoryId,
      categoryName: this.string(value.categoryName),
      sellerId,
      sellerName: this.string(value.sellerName),
      status: (this.string(value.status) as ListingSearchStatus | undefined) ?? fallbackStatus ?? 'PUBLISHED',
      attributes: this.record(value.attributes) ?? {},
      priceMinCents: this.number(value.priceMinCents),
      priceMaxCents: this.number(value.priceMaxCents),
      currency: this.string(value.currency),
      ratingAverage: this.number(value.ratingAverage),
      ratingCount: this.number(value.ratingCount),
      inStock: this.boolean(value.inStock),
      freeShipping: this.boolean(value.freeShipping),
      bestSellerScore: this.number(value.bestSellerScore),
      mediaUrls: this.stringArray(value.mediaUrls),
      publishedAt: this.string(value.publishedAt),
      updatedAt: this.string(value.updatedAt) ?? new Date().toISOString()
    };
  }

  private object(value: unknown): EventPayload | null {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as EventPayload) : null;
  }

  private record(value: unknown): Record<string, unknown> | undefined {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
  }

  private string(value: unknown): string | undefined {
    return typeof value === 'string' && value.length > 0 ? value : undefined;
  }

  private number(value: unknown): number | undefined {
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  }

  private boolean(value: unknown): boolean | undefined {
    return typeof value === 'boolean' ? value : undefined;
  }

  private stringArray(value: unknown): string[] | undefined {
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : undefined;
  }
}
