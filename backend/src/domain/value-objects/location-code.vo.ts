/**
 * Value Object: LocationCode (código do local no almoxarifado)
 */
export class LocationCode {
  private readonly _value: string;

  private constructor(value: string) {
    const trimmed = value?.trim() ?? '';
    if (!trimmed) {
      throw new Error('Código do local não pode ser vazio');
    }
    if (trimmed.length > 20) {
      throw new Error('Código do local deve ter no máximo 20 caracteres');
    }
    this._value = trimmed.toUpperCase();
  }

  static create(value: string): LocationCode {
    return new LocationCode(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: LocationCode): boolean {
    return this._value === other._value;
  }
}
