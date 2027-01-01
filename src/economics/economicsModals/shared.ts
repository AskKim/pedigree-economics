/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Shared props and class strings for the economics overlay modals.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * Constants and the props interface shared by `EconomicsModals.tsx` and its parts under
 * `src/components/economics/economicsModals/`.
 */
import type { ChangeEvent, Dispatch, FormEvent, RefObject, SetStateAction } from 'react';
import type { useAsyncSubmitLock } from '@askkim/offline-pwa-engine/react/useAsyncSubmitLock';
import type {
  Animal,
  BreedingRecord,
  FeedBatch,
  LedgerEntry,
  SpeciesProfile,
  WeightUnit,
  YouthProjectBook,
} from '@askkim/pedigree-host/domain/models';
import type { Youth4hBooksProps, YouthFfaBooksProps } from '../EconomicsHeaderBar';
import type {
  LedgerFormDraft,
  ProcessingFormDraft,
  YouthProjectFormDraft,
} from '../ledgerDrafts';

interface EconomicsModalsProps extends Youth4hBooksProps, YouthFfaBooksProps {
  animals: Animal[];
  breedings: BreedingRecord[];
  currencyCode: string;
  draftDressOutPreview: number | undefined;
  feedBatches: FeedBatch[];
  handleReceiptFileChange: (e: ChangeEvent<HTMLInputElement, Element>) => Promise<void>;
  handleSubmitLedger: (e: FormEvent<Element>) => Promise<void>;
  handleSubmitProcessing: (e: FormEvent<Element>) => Promise<void>;
  hydratedLightboxReceipt: { entryId: string; dataUrl: string; } | null;
  ledgerDialogRef: RefObject<HTMLDivElement | null>;
  ledgerDraft: LedgerFormDraft;
  ledgerError: string | null;
  ledgerModalOpen: boolean;
  ledgerSubmitLock: ReturnType<typeof useAsyncSubmitLock>;
  lightboxDialogRef: RefObject<HTMLDivElement | null>;
  lightboxEntry: LedgerEntry | null;
  procDialogRef: RefObject<HTMLDivElement | null>;
  procDraft: ProcessingFormDraft;
  procError: string | null;
  procModalOpen: boolean;
  procSubmitLock: ReturnType<typeof useAsyncSubmitLock>;
  receiptBusy: boolean;
  receiptInputRef: RefObject<HTMLInputElement | null>;
  setLedgerDraft: Dispatch<SetStateAction<LedgerFormDraft>>;
  setLedgerModalOpen: Dispatch<SetStateAction<boolean>>;
  setLightboxEntry: Dispatch<SetStateAction<LedgerEntry | null>>;
  setProcDraft: Dispatch<SetStateAction<ProcessingFormDraft>>;
  setProcModalOpen: Dispatch<SetStateAction<boolean>>;
  speciesProfile: SpeciesProfile;
  weightUnit: WeightUnit;
  youthProjectBooks: YouthProjectBook[];
}

export type { EconomicsModalsProps };

export interface YouthProjectBookModalViewModel {
  animals: Animal[];
  closeProject: () => void;
  currencyCode: string;
  handleSubmitProject: (e: FormEvent<Element>) => Promise<void>;
  patchProjectDraft: (patch: Partial<YouthProjectFormDraft>) => void;
  projectDialogRef: RefObject<HTMLDivElement | null>;
  projectDraft: YouthProjectFormDraft;
  projectError: string | null;
  projectOrgFieldLabel: string;
  projectSubmitLock: ReturnType<typeof useAsyncSubmitLock>;
  speciesProfile: SpeciesProfile;
  toggleProjectAnimal: (animalId: string, checked: boolean) => void;
  youthBooksLabel: string;
  youth4hBooksEnabled: boolean;
  youthFfaBooksEnabled: boolean;
}

export const OVERLAY_60 = 'fixed inset-0 kb-overlay z-(--z-modal) bg-black/60 backdrop-blur-xs flex items-center justify-center';
export const OVERLAY_75 = 'fixed inset-0 kb-overlay z-(--z-modal) bg-black/75 flex items-center justify-center';
export const MODAL_FORM = 'bg-[var(--workspace-surface)] border border-[var(--workspace-border)] rounded-2xl w-full max-w-2xl kb-sheet-90vh overflow-y-auto p-5 space-y-4 shadow-2xl scrollbar-themed';
export const MODAL_HEADER = 'flex items-center justify-between gap-2';
export const MODAL_TITLE = 'text-base font-bold';
export const ERROR_BOX = 'rounded-xl border border-[var(--workspace-terracotta)] bg-[var(--workspace-terracotta-tint)] px-3 py-2 text-xs';
export const FIELD_GRID = 'grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs';
export const FIELD = 'block space-y-1';
export const FIELD_WIDE = 'block space-y-1 sm:col-span-2';
export const FIELD_NOTES = 'block space-y-1 text-xs';
export const INPUT = 'w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--workspace-canvas)] border border-[var(--workspace-border)]';
export const INPUT_DATE = 'w-full min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[var(--workspace-canvas)] border border-[var(--workspace-border)]';
export const TEXTAREA = 'w-full px-3 py-2 rounded-lg bg-[var(--workspace-canvas)] border border-[var(--workspace-border)]';
export const MODAL_FOOTER = 'flex justify-end gap-2 pt-2';
