/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: The 4-H / FFA project books area — the project cards, the feed log drawer, the project editor and the printable completion report.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * Shared youth project books editor added on 2027-01-01 (T5-07a) so the economics screen's youth
 * tab and the standalone `YouthProjectBooksScreen` render one copy of the same element tree. All
 * state comes from `useYouthProjectBooksEditor`; the parts under `economics/` are unchanged.
 */
import type { AnimalPhoto, CareLog } from '@askkim/pedigree-host/domain/models';
import type {
  Animal,
  BreedingRecord,
  LedgerEntry,
  SpeciesProfile,
  WorkspaceSettings,
  YouthProjectBook,
} from '@askkim/pedigree-host/domain/models';
import { usePedigreeHostUi } from '@askkim/pedigree-host/ui';
import type { useAsyncKeyedLock } from '@askkim/offline-pwa-engine/react/useAsyncSubmitLock';
import { forwardRef, useImperativeHandle } from 'react';
import { ProjectBookModal } from './economicsModals/ProjectBookModal';
import type { EconomicsTab } from './ledgerDrafts';
import { ProjectsTab } from './ProjectsTab';
import { useYouthProjectBooksEditor } from './useYouthProjectBooksEditor';

export interface YouthProjectBooksEditorProps {
  activeTab: EconomicsTab;
  animalPhotos?: readonly AnimalPhoto[];
  animals: Animal[];
  breedings: BreedingRecord[];
  careLogs?: readonly CareLog[];
  currencyCode: string;
  deleteLock: ReturnType<typeof useAsyncKeyedLock>;
  ledgerEntries: LedgerEntry[];
  onDeleteYouthProjectBook: (id: string) => Promise<void> | void;
  onNotice: (message: string) => void;
  onSaveYouthProjectBook: (
    draft: Omit<YouthProjectBook, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<boolean>;
  settings: WorkspaceSettings;
  speciesProfile: SpeciesProfile;
  youthProjectBooks: YouthProjectBook[];
}

export interface YouthProjectBooksEditorHandle {
  openNewProjectBook: () => void;
}

export const YouthProjectBooksEditor = forwardRef<
  YouthProjectBooksEditorHandle,
  YouthProjectBooksEditorProps
>(function YouthProjectBooksEditor({
  activeTab,
  animalPhotos,
  animals,
  breedings,
  careLogs,
  currencyCode,
  deleteLock,
  ledgerEntries,
  onDeleteYouthProjectBook,
  onNotice,
  onSaveYouthProjectBook,
  settings,
  speciesProfile,
  youthProjectBooks,
}: YouthProjectBooksEditorProps, ref) {
  const { PrintPreviewModal } = usePedigreeHostUi();
  const editor = useYouthProjectBooksEditor({
    animals,
    breedings,
    currencyCode,
    deleteLock,
    ledgerEntries,
    onNotice,
    onSaveYouthProjectBook,
    settings,
    speciesProfile,
    youthProjectBooks,
  });

  useImperativeHandle(
    ref,
    () => ({ openNewProjectBook: () => editor.startNewProjectBook() }),
    [editor]
  );

  return (
    <>
      <ProjectsTab
        {...{
          activeTab,
          animalPhotos,
          careLogs,
          currencyCode,
          deleteLock,
          onDeleteYouthProjectBook,
          settings,
          speciesProfile,
          ...editor.projectsTabProps,
        }}
      />

      {editor.projectModalOpen && <ProjectBookModal model={editor.projectBookModalProps} />}

      {editor.reportPreview && (
        <PrintPreviewModal
          title={editor.reportPreview.title}
          filename={editor.reportPreview.filename}
          htmlContent={editor.reportPreview.htmlContent}
          onClose={() => editor.setReportPreview(null)}
        />
      )}
    </>
  );
});
