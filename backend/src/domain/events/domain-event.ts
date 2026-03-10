import { v4 as uuidv4 } from 'uuid';

/**
 * Marca base para todos os eventos de domínio
 */
export interface DomainEvent {
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly aggregateType: string;
  readonly eventType: string;
}

export function createDomainEvent(
  aggregateType: string,
  eventType: string,
  payload: Record<string, unknown>
): DomainEvent & Record<string, unknown> {
  return {
    eventId: uuidv4(),
    occurredAt: new Date(),
    aggregateType,
    eventType,
    ...payload,
  };
}
