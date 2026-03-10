import { SKU } from '../value-objects/sku.vo';
import { ProductCategory } from '../value-objects/product-category.vo';

/**
 * Entidade: Product (Contexto: Catálogo de Produtos)
 * Raiz de agregado no bounded context Product Catalog
 */
export class Product {
  private _id: string;
  private _sku: SKU;
  private _name: string;
  private _description: string | null;
  private _category: ProductCategory | null;
  private _categoryId: string | null;
  private _unit: string;
  private _reorderPoint: number;
  private _minStock: number;
  private _maxStock: number;
  private _active: boolean;

  private constructor(props: {
    id: string;
    sku: SKU;
    name: string;
    description?: string | null;
    category?: ProductCategory | null;
    categoryId?: string | null;
    unit: string;
    reorderPoint: number;
    minStock: number;
    maxStock: number;
    active: boolean;
  }) {
    this._id = props.id;
    this._sku = props.sku;
    this._name = props.name;
    this._description = props.description ?? null;
    this._category = props.category ?? null;
    this._categoryId = props.categoryId ?? null;
    this._unit = props.unit;
    this._reorderPoint = Math.max(0, props.reorderPoint);
    this._minStock = Math.max(0, props.minStock);
    this._maxStock = Math.max(props.minStock, props.maxStock);
    this._active = props.active ?? true;
  }

  static create(props: {
    id: string;
    sku: string;
    name: string;
    description?: string | null;
    categoryCode?: string;
    categoryName?: string;
    categoryId?: string | null;
    unit: string;
    reorderPoint?: number;
    minStock?: number;
    maxStock?: number;
  }): Product {
    if (!props.name?.trim()) throw new Error('Nome do produto é obrigatório');
    if (!props.unit?.trim()) throw new Error('Unidade é obrigatória');
    const category =
      props.categoryCode && props.categoryName
        ? ProductCategory.create(props.categoryCode, props.categoryName, props.categoryId ?? undefined)
        : null;
    return new Product({
      id: props.id,
      sku: SKU.create(props.sku),
      name: props.name.trim(),
      description: props.description ?? null,
      category,
      categoryId: props.categoryId ?? null,
      unit: props.unit.trim(),
      reorderPoint: props.reorderPoint ?? 0,
      minStock: props.minStock ?? 0,
      maxStock: props.maxStock ?? 0,
      active: true,
    });
  }

  static reconstitute(props: {
    id: string;
    sku: string;
    name: string;
    description?: string | null;
    categoryCode?: string;
    categoryName?: string;
    categoryId?: string | null;
    unit: string;
    reorderPoint: number;
    minStock: number;
    maxStock: number;
    active: boolean;
  }): Product {
    const category =
      props.categoryCode && props.categoryName
        ? ProductCategory.create(props.categoryCode, props.categoryName, props.categoryId ?? undefined)
        : null;
    return new Product({
      id: props.id,
      sku: SKU.create(props.sku),
      name: props.name,
      description: props.description ?? null,
      category,
      categoryId: props.categoryId ?? null,
      unit: props.unit,
      reorderPoint: props.reorderPoint,
      minStock: props.minStock,
      maxStock: props.maxStock,
      active: props.active,
    });
  }

  get id(): string {
    return this._id;
  }
  get sku(): SKU {
    return this._sku;
  }
  get name(): string {
    return this._name;
  }
  get description(): string | null {
    return this._description;
  }
  get category(): ProductCategory | null {
    return this._category;
  }
  get categoryId(): string | null {
    return this._categoryId;
  }
  get unit(): string {
    return this._unit;
  }
  get reorderPoint(): number {
    return this._reorderPoint;
  }
  get minStock(): number {
    return this._minStock;
  }
  get maxStock(): number {
    return this._maxStock;
  }
  get active(): boolean {
    return this._active;
  }

  isLowStock(currentQuantity: number): boolean {
    return this._reorderPoint > 0 && currentQuantity <= this._reorderPoint;
  }
}
