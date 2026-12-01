import { FieldMetadataType, ViewFilterOperand } from 'twenty-shared/types';

import { getFlatFieldMetadataMock } from 'src/engine/metadata-modules/flat-field-metadata/__mocks__/get-flat-field-metadata.mock';
import { validatePageLayoutFilterDefaultValue } from 'src/engine/metadata-modules/flat-page-layout-filter/validators/utils/validate-page-layout-filter-default-value.util';
import { PageLayoutFilterExceptionCode } from 'src/engine/metadata-modules/page-layout-filter/exceptions/page-layout-filter.exception';
import { type PageLayoutFilterDefaultValue } from 'src/engine/metadata-modules/page-layout-filter/types/page-layout-filter-default-value.type';
import { ViewFilterExceptionCode } from 'src/engine/metadata-modules/view-filter/exceptions/view-filter.exception';

const EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS = { byUniversalIdentifier: {} };

const buildFlatFieldMetadata = (type: FieldMetadataType) =>
  getFlatFieldMetadataMock({
    universalIdentifier: `${type}-field-universal-identifier`,
    objectMetadataId: 'object-metadata-id',
    type,
  });

const SELECT_FLAT_FIELD_METADATA = getFlatFieldMetadataMock({
  universalIdentifier: 'select-field-universal-identifier',
  objectMetadataId: 'object-metadata-id',
  type: FieldMetadataType.SELECT,
  options: [
    {
      id: 'option-a-id',
      value: 'OPTION_A',
      label: 'Option A',
      position: 0,
      color: 'red',
    },
  ],
});

describe('validatePageLayoutFilterDefaultValue', () => {
  it('should accept a null default value', () => {
    expect(
      validatePageLayoutFilterDefaultValue({
        defaultValue: null,
        flatFieldMetadata: buildFlatFieldMetadata(FieldMetadataType.TEXT),
        flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
      }),
    ).toEqual([]);
  });

  it('should accept an operand and a value supported by the source field', () => {
    expect(
      validatePageLayoutFilterDefaultValue({
        defaultValue: { operand: ViewFilterOperand.CONTAINS, value: 'Acme' },
        flatFieldMetadata: buildFlatFieldMetadata(FieldMetadataType.TEXT),
        flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
      }),
    ).toEqual([]);
  });

  it('should accept an operand that expects no value', () => {
    expect(
      validatePageLayoutFilterDefaultValue({
        defaultValue: { operand: ViewFilterOperand.IS_NOT_EMPTY, value: '' },
        flatFieldMetadata: buildFlatFieldMetadata(FieldMetadataType.NUMBER),
        flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
      }),
    ).toEqual([]);
  });

  it('should reject a value that is not a string', () => {
    const errors = validatePageLayoutFilterDefaultValue({
      defaultValue: {
        operand: ViewFilterOperand.IS,
        value: 42,
      } as unknown as PageLayoutFilterDefaultValue,
      flatFieldMetadata: buildFlatFieldMetadata(FieldMetadataType.NUMBER),
      flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe(
      PageLayoutFilterExceptionCode.INVALID_PAGE_LAYOUT_FILTER_DATA,
    );
    expect(errors[0].value).toBe(42);
  });

  it('should reject an operand the source field does not support', () => {
    const errors = validatePageLayoutFilterDefaultValue({
      defaultValue: {
        operand: ViewFilterOperand.IS_AFTER,
        value: '2024-01-01T00:00:00.000Z',
      },
      flatFieldMetadata: buildFlatFieldMetadata(FieldMetadataType.TEXT),
      flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe(
      ViewFilterExceptionCode.INVALID_VIEW_FILTER_DATA,
    );
    expect(errors[0].message).toContain(
      'Operand "IS_AFTER" is not supported on field type "TEXT"',
    );
  });

  it('should reject a value that is not valid for its operand', () => {
    const errors = validatePageLayoutFilterDefaultValue({
      defaultValue: { operand: ViewFilterOperand.IS, value: 'not-a-number' },
      flatFieldMetadata: buildFlatFieldMetadata(FieldMetadataType.NUMBER),
      flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe(
      ViewFilterExceptionCode.INVALID_VIEW_FILTER_DATA,
    );
    expect(errors[0].message).toContain(
      'Value "not-a-number" is not valid for operand "IS" on field type "NUMBER"',
    );
  });

  it('should accept a select option that exists on the source field', () => {
    expect(
      validatePageLayoutFilterDefaultValue({
        defaultValue: { operand: ViewFilterOperand.IS, value: '["OPTION_A"]' },
        flatFieldMetadata: SELECT_FLAT_FIELD_METADATA,
        flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
      }),
    ).toEqual([]);
  });

  it('should reject a select option that does not exist on the source field', () => {
    const errors = validatePageLayoutFilterDefaultValue({
      defaultValue: { operand: ViewFilterOperand.IS, value: '["OPTION_B"]' },
      flatFieldMetadata: SELECT_FLAT_FIELD_METADATA,
      flatFieldMetadataOptionMaps: EMPTY_FLAT_FIELD_METADATA_OPTION_MAPS,
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe(
      ViewFilterExceptionCode.INVALID_VIEW_FILTER_DATA,
    );
    expect(errors[0].message).toContain('OPTION_B');
  });
});
