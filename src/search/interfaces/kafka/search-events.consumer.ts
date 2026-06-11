import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, KafkaContext, Payload } from '@nestjs/microservices';
import { SyncSearchIndexUseCase } from '../../application/use-cases/sync-search-index.use-case';

@Controller()
export class SearchEventsConsumer {
  constructor(private readonly syncSearchIndexUseCase: SyncSearchIndexUseCase) {}

  @EventPattern('catalog.listing.published.v1')
  async handleListingPublished(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.upsertFromPayload(payload, 'PUBLISHED');
    await this.syncSearchIndexUseCase.statusFromPayload(payload, 'PUBLISHED');
    this.logConsumed(context, payload);
  }

  @EventPattern('catalog.listing.updated.v1')
  async handleListingUpdated(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.upsertFromPayload(payload);
    this.logConsumed(context, payload);
  }

  @EventPattern('catalog.listing.paused.v1')
  async handleListingPaused(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.statusFromPayload(payload, 'PAUSED');
    this.logConsumed(context, payload);
  }

  @EventPattern('catalog.listing.archived.v1')
  async handleListingArchived(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.statusFromPayload(payload, 'ARCHIVED');
    this.logConsumed(context, payload);
  }

  @EventPattern('catalog.listing.blocked.v1')
  async handleListingBlocked(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.statusFromPayload(payload, 'BLOCKED');
    this.logConsumed(context, payload);
  }

  @EventPattern('inventory.stock.adjusted.v1')
  async handleStockAdjusted(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.stockFromPayload(payload);
    this.logConsumed(context, payload);
  }

  @EventPattern('review.rating.updated.v1')
  async handleRatingUpdated(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.ratingFromPayload(payload);
    this.logConsumed(context, payload);
  }

  @EventPattern('promotion.price.updated.v1')
  async handlePriceUpdated(@Payload() payload: unknown, @Ctx() context: KafkaContext): Promise<void> {
    await this.syncSearchIndexUseCase.priceFromPayload(payload);
    this.logConsumed(context, payload);
  }

  private logConsumed(context: KafkaContext, payload: unknown): void {
    console.log('[search-service] consumed integration event', {
      topic: context.getTopic(),
      partition: context.getPartition(),
      offset: context.getMessage().offset,
      payload
    });
  }
}
