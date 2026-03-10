/**
 * Value Object: ProductCategory
 */
export class ProductCategory {
  private readonly _code: string;
  private readonly _name: string;
  private readonly _parentId: string | null;

  private constructor(code: string, name: string, parentId: string | null = null) {
    if (!code?.trim()) throw new Error('Código da categoria é obrigatório');
    if (!name?.trim()) throw new Error('Nome da categoria é obrigatório');
    this._code = code.trim();
    this._name = name.trim();
    this._parentId = parentId ?? null;
  }

  static create(code: string, name: string, parentId?: string | null): ProductCategory {
    return new ProductCategory(code, name, parentId);
  }

  get code(): string {
    return this._code;
  }

  get name(): string {
    return this._name;
  }

  get parentId(): string | null {
    return this._parentId;
  }
}
