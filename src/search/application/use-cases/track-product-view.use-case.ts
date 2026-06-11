import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { retryKafkaStartup } from '../../../kafka-startup';
import { KAFKA_CLIENT } from '../../../kafka.constants';
import { productViewedEvent } from '../../domain/search-events';

@Injectable()
export class TrackProductViewUseCase implements OnModuleInit {
  constructor(@Inject(KAFKA_CLIENT) private readonly client: ClientKafka) {}

  async onModuleInit(): Promise<void> {
    await retryKafkaStartup('connect search product-view producer', () => this.client.connect());
  }

  async execute(input: { listingId: string; customerId?: string }) {
    const event = productViewedEvent(input);
    await firstValueFrom(this.client.emit(event.topic, event.payload));
    return { topic: event.topic, payload: event.payload };
  }
}
