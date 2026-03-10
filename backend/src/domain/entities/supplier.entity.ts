/**
 * Entidade: Supplier (Contexto: Compras)
 */
export class Supplier {
  private _id: string;
  private _name: string;
  private _document: string | null;
  private _contact: string | null;
  private _active: boolean;

  private constructor(props: {
    id: string;
    name: string;
    document: string | null;
    contact: string | null;
    active: boolean;
  }) {
    this._id = props.id;
    this._name = props.name;
    this._document = props.document ?? null;
    this._contact = props.contact ?? null;
    this._active = props.active ?? true;
  }

  static create(props: {
    id: string;
    name: string;
    document?: string | null;
    contact?: string | null;
  }): Supplier {
    if (!props.name?.trim()) throw new Error('Nome do fornecedor é obrigatório');
    return new Supplier({
      id: props.id,
      name: props.name.trim(),
      document: props.document ?? null,
      contact: props.contact ?? null,
      active: true,
    });
  }

  static reconstitute(props: {
    id: string;
    name: string;
    document: string | null;
    contact: string | null;
    active: boolean;
  }): Supplier {
    return new Supplier(props);
  }

  get id(): string {
    return this._id;
  }
  get name(): string {
    return this._name;
  }
  get document(): string | null {
    return this._document;
  }
  get contact(): string | null {
    return this._contact;
  }
  get active(): boolean {
    return this._active;
  }
}
