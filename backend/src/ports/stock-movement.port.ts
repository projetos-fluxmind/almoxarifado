/**
 * Porta para persistir registro de movimentação (auditoria).
 * O agregado emite eventos; o adapter persiste o movimento na mesma transação.
 */
export type MovementType = 'ENTRY' | 'EXIT' | 'TRANSFER' | 'ADJUSTMENT';

export interface RecordMovementParams {
  id: string;
  type: MovementType;
  productId: string;
  locationIdFrom: string | null;
  locationIdTo: string | null;
  quantity: number;
  unit: string;
  reason: string;
  reference: string | null;
  userId?: string | null;
}

export interface IStockMovementRecorder {
  record(params: RecordMovementParams): Promise<void>;
}
