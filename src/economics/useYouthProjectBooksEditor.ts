/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: The state behind the 4-H / FFA project books — the project editor draft, the inline feed log and the printable completion report.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * Youth project books editor state, locks, summaries and handlers, lifted out of
 * `EconomicsLedgerScreen.tsx` on 2027-01-01 (T5-07a) so the economics tab and the standalone
 * youth project books screen share one copy. The code, messages and guards are unchanged.
 */
import { FormEvent, useMemo, useState } from 'react';
import {
  generateUuid,
  moneyInputError,
  todayDateIso,
  type Animal,
  type BreedingRecord,
  type LedgerEntry,
  type SpeciesProfile,
  type WorkspaceSettings,
  type YouthProjectBook,
  type YouthProjectFeedLogEntry,
} from '@askkim/pedigree-host/domain/models';
import { usePedigreeHostUi } from '@askkim/pedigree-host/ui';
import { useAccessibleDialog } from '@askkim/offline-pwa-engine/react/useAccessibleDialog';
import {
  useAsyncKeyedLock,
  useAsyncSubmitLock,
} from '@askkim/offline-pwa-engine/react/useAsyncSubmitLock';
import { evaluateYouthProjectSummary } from '../economicsLedger';
import { formatYouthBooksLabel } from './EconomicsHeaderBar';
import type { YouthProjectFormDraft } from './ledgerDrafts';
import { makeEmptyProjectDraft, parseCurrencyInputToCents } from './ledgerDrafts';

export interface UseYouthProjectBooksEditorOptions {
  animals: Animal[];
  breedings: BreedingRecord[];
  currencyCode: string;
  deleteLock: ReturnType<typeof useAsyncKeyedLock>;
  ledgerEntries: LedgerEntry[];
  onNotice: (message: string) => void;
  onSaveYouthProjectBook: (
    draft: Omit<YouthProjectBook, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<boolean>;
  settings: WorkspaceSettings;
  speciesProfile: SpeciesProfile;
  youthProjectBooks: YouthProjectBook[];
}

export function useYouthProjectBooksEditor({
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
}: UseYouthProjectBooksEditorOptions) {
  const { isAppRouteEnabled } = usePedigreeHostUi();

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectDraft, setProjectDraft] = useState<YouthProjectFormDraft>(() =>
    makeEmptyProjectDraft(settings.breederName || '')
  );
  const [projectError, setProjectError] = useState<string | null>(null);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [expandedFeedProjectId, setExpandedFeedProjectId] = useState<string | null>(null);
  const [feedLogDateIso, setFeedLogDateIso] = useState<string | null>(null);
  const [feedLogType, setFeedLogType] = useState('');
  const [feedLogQty, setFeedLogQty] = useState('');
  const [feedLogUnit, setFeedLogUnit] = useState('lbs');
  const [feedLogCost, setFeedLogCost] = useState('');
  const [feedLogBatchId, setFeedLogBatchId] = useState('');
  const [feedLogNotes, setFeedLogNotes] = useState('');
  const [reportPreview, setReportPreview] = useState<{
    title: string;
    filename: string;
    htmlContent: string;
  } | null>(null);

  const projectSubmitLock = useAsyncSubmitLock();
  const feedLogSubmitLock = useAsyncSubmitLock();

  const youth4hBooksEnabled = Boolean(isAppRouteEnabled?.('youth-4h-books') ?? true);
  const youthFfaBooksEnabled = Boolean(isAppRouteEnabled?.('youth-ffa-books') ?? true);
  const youthBooksLabel = formatYouthBooksLabel(youth4hBooksEnabled, youthFfaBooksEnabled);
  const projectOrgFieldLabel =
    youth4hBooksEnabled && youthFfaBooksEnabled
      ? 'Club / FFA Chapter'
      : youthFfaBooksEnabled
        ? 'FFA Chapter'
        : 'Club / Chapter';

  const projectDialogRef = useAccessibleDialog({
    isOpen: projectModalOpen,
    onClose: () => setProjectModalOpen(false),
  });

  const projectSummaries = useMemo(
    () =>
      youthProjectBooks.map((project) =>
        evaluateYouthProjectSummary(project, { animals, breedings, ledgerEntries })
      ),
    [youthProjectBooks, animals, breedings, ledgerEntries]
  );

  const patchProjectDraft = (patch: Partial<YouthProjectFormDraft>) =>
    setProjectDraft((prev) => ({ ...prev, ...patch }));

  const toggleProjectAnimal = (animalId: string, checked: boolean) =>
    setProjectDraft((prev) => ({
      ...prev,
      linkedAnimalIds: checked
        ? [...prev.linkedAnimalIds, animalId]
        : prev.linkedAnimalIds.filter((x) => x !== animalId),
    }));

  const handleSubmitProject = async (e: FormEvent<Element>) => {
    e.preventDefault();
    const projectTitle = projectDraft.projectTitle.trim();
    if (!projectTitle) {
      setProjectError('Please enter a project title.');
      return;
    }
    const projectMoneyError =
      moneyInputError(projectDraft.startingInventoryValue) ||
      moneyInputError(projectDraft.endingInventoryValue);
    if (projectMoneyError) {
      setProjectError(projectMoneyError);
      return;
    }
    setProjectError(null);
    const existingBook = projectDraft.id
      ? youthProjectBooks.find((p) => p.id === projectDraft.id)
      : undefined;

    const res = await projectSubmitLock.runLocked(() =>
      onSaveYouthProjectBook({
        ...(projectDraft.id ? { id: projectDraft.id } : {}),
        ...(projectDraft._rev !== undefined ? { _rev: projectDraft._rev } : {}),
        species: speciesProfile.name,
        organization: projectDraft.organization,
        projectTitle,
        memberName: projectDraft.memberName.trim(),
        clubOrChapter: projectDraft.clubOrChapter.trim(),
        leaderOrAdvisor: projectDraft.leaderOrAdvisor.trim(),
        projectYear: projectDraft.projectYear.trim() || todayDateIso().slice(0, 4),
        startDateIso: projectDraft.startDateIso.trim() || todayDateIso(),
        endDateIso: projectDraft.endDateIso.trim(),
        status: projectDraft.status,
        linkedAnimalIds: projectDraft.linkedAnimalIds,
        linkedBreedingIds: projectDraft.linkedBreedingIds,
        startingInventoryValueCents: parseCurrencyInputToCents(projectDraft.startingInventoryValue),
        endingInventoryValueCents: parseCurrencyInputToCents(projectDraft.endingInventoryValue),
        feedLogs: existingBook?.feedLogs ?? [],
        goalsAndReflection: projectDraft.goalsAndReflection.trim(),
        showAndCommunityNotes: projectDraft.showAndCommunityNotes.trim(),
        notes: projectDraft.notes.trim(),
      })
    );
    if (!res.skipped && res.value) {
      setProjectModalOpen(false);
    }
  };

  const handleAddProjectFeedLog = async (project: YouthProjectBook, e: FormEvent<Element>) => {
    e.preventDefault();
    const feedType = feedLogType.trim();
    const qty = Number.parseFloat(feedLogQty);
    const costCents = parseCurrencyInputToCents(feedLogCost);
    if (!feedType) {
      onNotice('Please enter a feed or ration description for the project feed log.');
      return;
    }
    const feedMoneyError = moneyInputError(feedLogCost);
    if (feedMoneyError) {
      onNotice(feedMoneyError);
      return;
    }
    const newEntry: YouthProjectFeedLogEntry = {
      id: generateUuid(),
      dateIso: feedLogDateIso || todayDateIso(),
      feedType,
      quantity: Number.isFinite(qty) && qty > 0 ? Number(qty.toFixed(2)) : 0,
      unit: feedLogUnit.trim() || 'lbs',
      costCents,
      ...(feedLogBatchId ? { linkedFeedBatchId: feedLogBatchId } : {}),
      ...(feedLogNotes.trim() ? { notes: feedLogNotes.trim() } : {}),
    };
    const res = await feedLogSubmitLock.runLocked(() =>
      onSaveYouthProjectBook({
        ...project,
        feedLogs: [newEntry, ...(project.feedLogs ?? [])],
      })
    );
    if (!res.skipped && res.value) {
      setFeedLogType('');
      setFeedLogQty('');
      setFeedLogCost('');
      setFeedLogBatchId('');
      setFeedLogNotes('');
    }
  };

  const handleRemoveProjectFeedLog = async (project: YouthProjectBook, entryId: string) => {
    await deleteLock.runKeyLocked(`yfl:${entryId}`, () =>
      onSaveYouthProjectBook({
        ...project,
        feedLogs: (project.feedLogs ?? []).filter((fl) => fl.id !== entryId),
      })
    );
  };

  const startNewProjectBook = () => {
    setProjectDraft(
      makeEmptyProjectDraft(settings.breederName || '', youth4hBooksEnabled ? '4-H' : 'FFA')
    );
    setProjectError(null);
    setProjectModalOpen(true);
  };

  const projectsTabProps = {
    confirmDeleteProjectId,
    expandedFeedProjectId,
    feedLogCost,
    feedLogDateIso: feedLogDateIso ?? todayDateIso(),
    feedLogQty,
    feedLogSubmitLock,
    feedLogType,
    feedLogUnit,
    handleAddProjectFeedLog,
    handleRemoveProjectFeedLog,
    projectSummaries,
    setConfirmDeleteProjectId,
    setExpandedFeedProjectId,
    setFeedLogCost,
    setFeedLogDateIso,
    setFeedLogQty,
    setFeedLogType,
    setFeedLogUnit,
    setProjectDraft,
    setProjectError,
    setProjectModalOpen,
    setReportPreview,
    youth4hBooksEnabled,
    youthFfaBooksEnabled,
  };

  const modalsProps = {
    handleSubmitProject,
    projectDialogRef,
    projectDraft,
    projectError,
    projectModalOpen,
    projectSubmitLock,
    reportPreview,
    setProjectDraft,
    setProjectModalOpen,
    setReportPreview,
    youth4hBooksEnabled,
    youthFfaBooksEnabled,
  };

  const projectBookModalProps = {
    animals,
    closeProject: () => setProjectModalOpen(false),
    currencyCode,
    handleSubmitProject,
    patchProjectDraft,
    projectDialogRef,
    projectDraft,
    projectError,
    projectOrgFieldLabel,
    projectSubmitLock,
    speciesProfile,
    toggleProjectAnimal,
    youthBooksLabel,
    youth4hBooksEnabled,
    youthFfaBooksEnabled,
  };

  return {
    confirmDeleteProjectId,
    expandedFeedProjectId,
    feedLogCost,
    feedLogDateIso,
    feedLogQty,
    feedLogSubmitLock,
    feedLogType,
    feedLogUnit,
    handleAddProjectFeedLog,
    handleRemoveProjectFeedLog,
    modalsProps,
    projectBookModalProps,
    projectDraft,
    projectError,
    projectModalOpen,
    projectOrgFieldLabel,
    projectSubmitLock,
    projectSummaries,
    projectsTabProps,
    reportPreview,
    setConfirmDeleteProjectId,
    setExpandedFeedProjectId,
    setFeedLogCost,
    setFeedLogDateIso,
    setFeedLogQty,
    setFeedLogType,
    setFeedLogUnit,
    setProjectDraft,
    setProjectError,
    setProjectModalOpen,
    setReportPreview,
    startNewProjectBook,
    youth4hBooksEnabled,
    youthBooksLabel,
    youthFfaBooksEnabled,
  };
}

export type YouthProjectBooksEditor = ReturnType<typeof useYouthProjectBooksEditor>;
