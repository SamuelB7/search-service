# search-service

Responsible for search indexes, keyword search, filters, facets, sorting, and autocomplete.

Search and discovery read-model service built with NestJS, OpenSearch, Kafka integration events, faceted search, sorting, autocomplete, and internal listing document upsert APIs.

## Project Origin

This microservice is part of the [ecommerce-eda](https://github.com/SamuelB7/ecommerce-eda) event-driven marketplace platform.

## Endpoints

- `GET /health`
- `POST /events/demo`
- `GET /search/products`
- `GET /search/categories/:categoryId/products`
- `GET /search/autocomplete`
- `GET /search/suggestions`
- `POST /search/product-views`
- `POST /internal/search/listings/upsert`
- `DELETE /internal/search/listings/:listingId`

Internal endpoints require `x-internal-token`.

## OpenSearch

- Listing index: `${OPENSEARCH_INDEX_PREFIX}_listing_search_documents`
- Autocomplete index: `${OPENSEARCH_INDEX_PREFIX}_autocomplete_terms`

## Demo Topic

- `search.demo.event.v1`

## Integration Events

Consumed:

- `catalog.listing.published.v1`
- `catalog.listing.updated.v1`
- `catalog.listing.paused.v1`
- `catalog.listing.archived.v1`
- `catalog.listing.blocked.v1`
- `inventory.stock.adjusted.v1`
- `review.rating.updated.v1`
- `promotion.price.updated.v1`

Published:

- `search.product_viewed.v1`
