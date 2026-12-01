import { faker } from '@faker-js/faker';
import { expectOneNotInternalServerErrorSnapshot } from 'test/integration/graphql/utils/expect-one-not-internal-server-error-snapshot.util';
import { createOnePageLayoutFilter } from 'test/integration/metadata/suites/page-layout-filter/utils/create-one-page-layout-filter.util';
import { updateOnePageLayoutFilter } from 'test/integration/metadata/suites/page-layout-filter/utils/update-one-page-layout-filter.util';
import { createOnePageLayout } from 'test/integration/metadata/suites/page-layout/utils/create-one-page-layout.util';
import { destroyOnePageLayout } from 'test/integration/metadata/suites/page-layout/utils/destroy-one-page-layout.util';
import { updateOnePageLayout } from 'test/integration/metadata/suites/page-layout/utils/update-one-page-layout.util';
import { findFieldMetadataIdByName } from 'test/integration/utils/find-field-metadata-id-by-name.util';
import { findObjectMetadataIdByName } from 'test/integration/utils/find-object-metadata-id-by-name.util';
import { PageLayoutType, ViewFilterOperand } from 'twenty-shared/types';

describe('Page layout filter update should fail', () => {
  const testEntityIds = {
    pageLayoutId: '',
    pageLayoutFilterId: '',
  };

  beforeAll(async () => {
    const { data } = await createOnePageLayout({
      expectToFail: false,
      input: {
        name: 'Dashboard For Filter Update Failures',
        type: PageLayoutType.DASHBOARD,
      },
    });

    testEntityIds.pageLayoutId = data.createPageLayout.id;

    const companyObjectMetadataId = await findObjectMetadataIdByName('company');

    const { data: filterData } = await createOnePageLayoutFilter({
      expectToFail: false,
      input: {
        label: 'Company name',
        pageLayoutId: testEntityIds.pageLayoutId,
        fieldMetadataId: await findFieldMetadataIdByName({
          objectMetadataId: companyObjectMetadataId,
          fieldName: 'name',
        }),
      },
    });

    testEntityIds.pageLayoutFilterId = filterData.createPageLayoutFilter.id;
  });

  afterAll(async () => {
    await destroyOnePageLayout({
      expectToFail: false,
      input: { id: testEntityIds.pageLayoutId },
    });
  });

  it('when updating a non-existent page layout filter', async () => {
    const { errors } = await updateOnePageLayoutFilter({
      expectToFail: true,
      input: {
        id: faker.string.uuid(),
        label: 'Updated label',
      },
    });

    expectOneNotInternalServerErrorSnapshot({ errors });
  });

  it('when the label is empty', async () => {
    const { errors } = await updateOnePageLayoutFilter({
      expectToFail: true,
      input: {
        id: testEntityIds.pageLayoutFilterId,
        label: '   ',
      },
    });

    expectOneNotInternalServerErrorSnapshot({ errors });
  });

  it('when the label is null', async () => {
    const { errors } = await updateOnePageLayoutFilter({
      expectToFail: true,
      input: {
        id: testEntityIds.pageLayoutFilterId,
        label: null,
      },
    });

    expectOneNotInternalServerErrorSnapshot({ errors });
  });

  it('when the default value operand is not supported by the source field', async () => {
    const { errors } = await updateOnePageLayoutFilter({
      expectToFail: true,
      input: {
        id: testEntityIds.pageLayoutFilterId,
        defaultValue: {
          operand: ViewFilterOperand.GREATER_THAN_OR_EQUAL,
          value: '10',
        },
      },
    });

    expectOneNotInternalServerErrorSnapshot({ errors });
  });

  it('when its page layout changes to a type that does not support filters', async () => {
    const { errors } = await updateOnePageLayout({
      expectToFail: true,
      input: {
        id: testEntityIds.pageLayoutId,
        type: PageLayoutType.RECORD_PAGE,
      },
    });

    expectOneNotInternalServerErrorSnapshot({ errors });
  });
});
