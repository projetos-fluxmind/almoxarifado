import { LocationCode } from '../value-objects/location-code.vo';

export type LocationType = 'WAREHOUSE' | 'BRANCH' | 'CELL' | 'SHELF';

/**
 * Entidade: WarehouseLocation
 */
export class WarehouseLocation {
  private _id: string;
  private _code: LocationCode;
  private _name: string;
  private _type: LocationType;
  private _parentId: string | null;

  private constructor(props: {
    id: string;
    code: LocationCode;
    name: string;
    type: LocationType;
    parentId: string | null;
  }) {
    this._id = props.id;
    this._code = props.code;
    this._name = props.name;
    this._type = props.type;
    this._parentId = props.parentId;
  }

  static create(props: {
    id: string;
    code: string;
    name: string;
    type: LocationType;
    parentId?: string | null;
  }): WarehouseLocation {
    if (!props.name?.trim()) throw new Error('Nome do local é obrigatório');
    return new WarehouseLocation({
      id: props.id,
      code: LocationCode.create(props.code),
      name: props.name.trim(),
      type: props.type ?? 'WAREHOUSE',
      parentId: props.parentId ?? null,
    });
  }

  static reconstitute(props: {
    id: string;
    code: string;
    name: string;
    type: LocationType;
    parentId: string | null;
  }): WarehouseLocation {
    return new WarehouseLocation({
      id: props.id,
      code: LocationCode.create(props.code),
      name: props.name,
      type: props.type,
      parentId: props.parentId,
    });
  }

  get id(): string {
    return this._id;
  }
  get code(): LocationCode {
    return this._code;
  }
  get name(): string {
    return this._name;
  }
  get type(): LocationType {
    return this._type;
  }
  get parentId(): string | null {
    return this._parentId;
  }
}
