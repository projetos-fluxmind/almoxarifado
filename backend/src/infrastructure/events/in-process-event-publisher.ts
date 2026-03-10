import { Injectable } from '@nestjs/common';
import type { IEventPublisher } from '../../ports/event-publisher.port';
import type { DomainEventPayload } from '../../ports/event-publisher.port';

type EventHandler = (event: DomainEventPayload) => void | Promise<void>;

/**
 * Event bus in-process: publica eventos e notifica handlers registrados.
 */
@Injectable()
export class InProcessEventPublisher implements IEventPublisher {
  private handlers: EventHandler[] = [];

  on(handler: EventHandler): void {
    this.handlers.push(handler);
  }

  async publish(event: DomainEventPayload): Promise<void> {
    for (const h of this.handlers) {
      await Promise.resolve(h(event));
    }
  }

  async publishAll(events: DomainEventPayload[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
