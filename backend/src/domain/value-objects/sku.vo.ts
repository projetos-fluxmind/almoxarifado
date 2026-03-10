/**
 * Value Object: SKU (código único do produto)
 * Invariantes: não vazio, formato definido, imutável
 */
export class SKU {
  private readonly _value: string;

  private constructor(value: string) {
    const trimmed = value?.trim() ?? '';
    if (!trimmed) {
      throw new Error('SKU não pode ser vazio');
    }
    if (trimmed.length > 50) {
      throw new Error('SKU deve ter no máximo 50 caracteres');
    }
    this._value = trimmed.toUpperCase();
  }

  static create(value: string): SKU {
    return new SKU(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: SKU): boolean {
    return this._value === other._value;
  }
}
