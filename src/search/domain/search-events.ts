export const productViewedEvent = (payload: { listingId: string; customerId?: string; occurredAt?: string }) => ({
  topic: 'search.product_viewed.v1',
  type: 'search.product_viewed.v1',
  payload: {
    ...payload,
    occurredAt: payload.occurredAt ?? new Date().toISOString()
  }
});
