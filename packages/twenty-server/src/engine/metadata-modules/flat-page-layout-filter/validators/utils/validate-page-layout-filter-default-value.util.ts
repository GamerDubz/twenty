import { msg, t } from '@lingui/core/macro';
import { isString } from '@sniptt/guards';
import { isDefined } from 'twenty-shared/utils';

import { type FlatFieldMetadataOptionMapsForOptions } from 'src/engine/metadata-modules/flat-field-metadata-option/utils/resolve-flat-field-metadata-options.util';
import { PageLayoutFilterExceptionCode } from 'src/engine/metadata-modules/page-layout-filter/exceptions/page-layout-filter.exception';
import { type PageLayoutFilterDefaultValue } from 'src/engine/metadata-modules/page-layout-filter/types/page-layout-filter-default-value.type';
import { type UniversalFlatFieldMetadata } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-field-metadata.type';
import { type FlatEntityValidationError } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/builders/types/failed-flat-entity-validation.type';
import { getIncompatibleViewFilterOperandError } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/utils/get-incompatible-view-filter-operand-error.util';
import { getInvalidViewFilterValueAndSelectOptionErrors } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/utils/get-invalid-view-filter-value-and-select-option-errors.util';

export const validatePageLayoutFilterDefaultValue = ({
  defaultValue,
  flatFieldMetadata,
  flatFieldMetadataOptionMaps,
}: {
  defaultValue: PageLayoutFilterDefaultValue | null;
  flatFieldMetadata: UniversalFlatFieldMetadata;
  flatFieldMetadataOptionMaps: FlatFieldMetadataOptionMapsForOptions;
}): FlatEntityValidationError[] => {
  if (!isDefined(defaultValue)) {
    return [];
  }

  if (!isString(defaultValue.value)) {
    return [
      {
        code: PageLayoutFilterExceptionCode.INVALID_PAGE_LAYOUT_FILTER_DATA,
        message: t`Page layout filter default value must be a string`,
        userFriendlyMessage: msg`Filter default value must be a string`,
        value: defaultValue.value,
      },
    ];
  }

  const incompatibleOperandError = getIncompatibleViewFilterOperandError({
    operand: defaultValue.operand,
    fieldType: flatFieldMetadata.type,
    subFieldName: undefined,
    relationTargetFieldType: undefined,
  });

  if (isDefined(incompatibleOperandError)) {
    return [incompatibleOperandError];
  }

  return getInvalidViewFilterValueAndSelectOptionErrors({
    operand: defaultValue.operand,
    value: defaultValue.value,
    fieldType: flatFieldMetadata.type,
    subFieldName: undefined,
    relationTargetFieldType: undefined,
    selectOptionFlatFieldMetadata: flatFieldMetadata,
    flatFieldMetadataOptionMaps,
  });
};
