/**
 * Value Object: Quantity
 * Invariantes: >= 0, unidade compatível
 */
export class Quantity {
  private readonly _value: number;
  private readonly _unit: string;

  private constructor(value: number, unit: string) {
    if (value < 0) {
      throw new Error('Quantidade não pode ser negativa');
    }
    if (!unit?.trim()) {
      throw new Error('Unidade é obrigatória');
    }
    this._value = value;
    this._unit = unit.trim();
  }

  static create(value: number, unit: string): Quantity {
    return new Quantity(value, unit);
  }

  static zero(unit: string): Quantity {
    return new Quantity(0, unit);
  }

  get value(): number {
    return this._value;
  }

  get unit(): string {
    return this._unit;
  }

  add(other: Quantity): Quantity {
    if (this._unit !== other._unit) {
      throw new Error('Unidades devem ser iguais para somar');
    }
    return new Quantity(this._value + other._value, this._unit);
  }

  subtract(other: Quantity): Quantity {
    if (this._unit !== other._unit) {
      throw new Error('Unidades devem ser iguais para subtrair');
    }
    if (this._value < other._value) {
      throw new Error('Quantidade insuficiente');
    }
    return new Quantity(this._value - other._value, this._unit);
  }

  lessThan(other: Quantity): boolean {
    if (this._unit !== other._unit) return false;
    return this._value < other._value;
  }

  equals(other: Quantity): boolean {
    return this._value === other._value && this._unit === other._unit;
  }
}
