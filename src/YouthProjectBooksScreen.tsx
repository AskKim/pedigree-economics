/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Standalone 4-H / FFA project books screen, so youth record books have their own menu entry instead of living inside Economics.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * Standalone youth project books screen added on 2027-01-01 (T5-07a). It renders the same
 * `YouthProjectBooksEditor` the economics youth tab uses, so there is one copy of the project
 * cards, feed log, project editor and printable report. Visibility of the 4-H and FFA books is
 * still controlled by the `youth-4h-books` and `youth-ffa-books` route flags.
 */
import type {
  AnimalPhoto,
  CareLog,
  WorkspaceSettings,
  YouthProjectBook,
} from '@askkim/pedigree-host/domain/models';
import type {
  Animal,
  BreedingRecord,
  LedgerEntry,
  SpeciesProfile,
} from '@askkim/pedigree-host/domain/models';
import { normalizeCurrencyCode } from '@askkim/pedigree-host/domain/models';
import { usePedigreeHostUi } from '@askkim/pedigree-host/ui';
import { useAsyncKeyedLock } from '@askkim/offline-pwa-engine/react/useAsyncSubmitLock';
import { useState } from 'react';
import { formatYouthBooksLabel } from './economics/EconomicsHeaderBar';
import { YouthProjectBooksEditor } from './economics/YouthProjectBooksEditor';

interface ActiveYouthBooksData {
  speciesProfile: SpeciesProfile;
  animals: Animal[];
  breedings: BreedingRecord[];
  ledgerEntries: LedgerEntry[];
  youthProjectBooks: YouthProjectBook[];
  animalPhotos: AnimalPhoto[];
  careLogs: CareLog[];
}

export interface YouthProjectBooksScreenProps {
  activeData: ActiveYouthBooksData;
  settings: WorkspaceSettings;
  onBackToHub: () => void;
  onSaveYouthProjectBook: (
    draft: Omit<YouthProjectBook, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<boolean>;
  onDeleteYouthProjectBook: (id: string) => Promise<void> | void;
}

export function YouthProjectBooksScreen({
  activeData,
  settings,
  onBackToHub,
  onSaveYouthProjectBook,
  onDeleteYouthProjectBook,
}: YouthProjectBooksScreenProps) {
  const { isAppRouteEnabled } = usePedigreeHostUi();
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const deleteLock = useAsyncKeyedLock();
  const { speciesProfile, animals, breedings, ledgerEntries, youthProjectBooks, animalPhotos, careLogs } =
    activeData;
  const currencyCode = normalizeCurrencyCode(settings.currencyCode, 'USD');
  const youth4hBooksEnabled = Boolean(isAppRouteEnabled?.('youth-4h-books') ?? true);
  const youthFfaBooksEnabled = Boolean(isAppRouteEnabled?.('youth-ffa-books') ?? true);
  const youthBooksLabel = formatYouthBooksLabel(youth4hBooksEnabled, youthFfaBooksEnabled);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold">{`${speciesProfile.name} ${youthBooksLabel} Project Books`}</h1>
          <p className="text-xs opacity-70">
            Track feed, costs, goals and printable completion reports for each youth project record book.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToHub}
          className="min-h-[38px] px-3 rounded-lg border border-[var(--workspace-border)] hover:bg-[var(--workspace-subtle)] text-xs font-semibold"
        >
          Back to Hub
        </button>
      </div>

      {actionNotice && (
        <div role="status" className="rounded-xl border border-[var(--workspace-border)] px-3 py-2 text-xs">
          {actionNotice}
        </div>
      )}

      <YouthProjectBooksEditor
        activeTab="youth"
        animalPhotos={animalPhotos}
        animals={animals}
        breedings={breedings}
        careLogs={careLogs}
        currencyCode={currencyCode}
        deleteLock={deleteLock}
        ledgerEntries={ledgerEntries}
        onDeleteYouthProjectBook={onDeleteYouthProjectBook}
        onNotice={setActionNotice}
        onSaveYouthProjectBook={onSaveYouthProjectBook}
        settings={settings}
        speciesProfile={speciesProfile}
        youthProjectBooks={youthProjectBooks}
      />
    </div>
  );
}
