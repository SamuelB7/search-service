import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { kafkaClientProvider } from '../kafka.config';
import { searchIndexProvider } from './infrastructure/opensearch/opensearch-search-index';
import { SearchController } from './interfaces/http/search.controller';
import { InternalTokenGuard } from './interfaces/http/internal-token.guard';
import { SearchEventsConsumer } from './interfaces/kafka/search-events.consumer';
import { SearchProductsUseCase } from './application/use-cases/search-products.use-case';
import { SearchSuggestionsUseCase } from './application/use-cases/search-suggestions.use-case';
import { SyncSearchIndexUseCase } from './application/use-cases/sync-search-index.use-case';
import { TrackProductViewUseCase } from './application/use-cases/track-product-view.use-case';
import { UpsertListingDocumentUseCase } from './application/use-cases/upsert-listing-document.use-case';

@Module({
  imports: [ClientsModule.register([kafkaClientProvider()])],
  controllers: [SearchController, SearchEventsConsumer],
  providers: [
    searchIndexProvider,
    InternalTokenGuard,
    SearchProductsUseCase,
    SearchSuggestionsUseCase,
    SyncSearchIndexUseCase,
    TrackProductViewUseCase,
    UpsertListingDocumentUseCase
  ]
})
export class SearchModule {}
