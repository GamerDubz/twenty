import { OpenRecordIn } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { inboxRecordRouteObjectNamesSelector } from '@/ai-chat/states/selectors/inboxRecordRouteObjectNamesSelector';
import { findCoreObjectShowPage } from '@/object-core/utils/findCoreObjectShowPage';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { useResolveOpenRecordIn } from '@/object-record/record-index/hooks/useResolveOpenRecordIn';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

export const useIsRecordOpenedInSplitView = (
  objectMetadataItem: Pick<EnrichedObjectMetadataItem, 'nameSingular'>,
) => {
  const isInSidePanel = useWorkspaceSurface().type === 'side-panel';
  const openRecordIn = useResolveOpenRecordIn(objectMetadataItem.nameSingular);

  const inboxRecordRouteObjectNames = useAtomStateValue(
    inboxRecordRouteObjectNamesSelector,
  );

  const hasCoreObjectShowPage = isDefined(
    findCoreObjectShowPage(objectMetadataItem.nameSingular),
  );

  // TODO(@bosiraphael): remove with IS_INBOX_VIEWS_ENABLED, the inbox thread page then always opens in split view
  const isInboxThreadRoute =
    objectMetadataItem.nameSingular ===
    inboxRecordRouteObjectNames?.nameSingular;

  return (
    !isInSidePanel &&
    (!hasCoreObjectShowPage || isInboxThreadRoute) &&
    openRecordIn === OpenRecordIn.SPLIT_VIEW
  );
};
