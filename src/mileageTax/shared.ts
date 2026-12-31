/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Shared props, form state and form helpers for the Mileage & Tax panel parts.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * Defines `MileageTaxPanelProps`, `MileageFormState`, `makeEmptyForm` and `logToFormState`.
 */
import type {
  Animal as _HostAnimal,
  AnimalPhoto as _HostAnimalPhoto,
  BreedingRecord as _HostBreedingRecord,
  CareLog as _HostCareLog,
  ClientContact as _HostClientContact,
  FeedAllocation as _HostFeedAllocation,
  FeedBatch as _HostFeedBatch,
  LedgerEntry as _HostLedgerEntry,
  MileageLog as _HostMileageLog,
  ProcessingLog as _HostProcessingLog,
  ShowEvent as _HostShowEvent,
  SpeciesProfile as _HostSpeciesProfile,
  YouthProjectBook as _HostYouthProjectBook,
} from '@askkim/pedigree-host/domain/models';
type ActiveSpeciesData = {
  speciesProfile: _HostSpeciesProfile;
  animals: _HostAnimal[];
  herdById: Map<string, _HostAnimal>;
  breedings: _HostBreedingRecord[];
  feedBatches: _HostFeedBatch[];
  feedAllocations: _HostFeedAllocation[];
  ledgerEntries: _HostLedgerEntry[];
  processingLogs: _HostProcessingLog[];
  youthProjectBooks: _HostYouthProjectBook[];
  animalPhotos: _HostAnimalPhoto[];
  careLogs: _HostCareLog[];
  mileageLogs: _HostMileageLog[];
  shows: _HostShowEvent[];
  clientContacts: _HostClientContact[];
};
import {
  WorkspaceSettings,
  DEFAULT_IRS_MILEAGE_RATE_CENTS,
  MileageLog,
  MileageTripPurpose,
} from '@askkim/pedigree-host/domain/models';
import { createMileageLogDraft } from '../mileageTaxLog';

export interface MileageTaxPanelProps {
  activeData: ActiveSpeciesData;
  settings: WorkspaceSettings;
  onSaveMileageLog: (
    draft: Omit<MileageLog, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<string | null> | Promise<boolean> | void;
  onDeleteMileageLog: (id: string) => Promise<void> | void;
}
export interface MileageFormState {
  id?: string;
  _rev?: number;
  dateIso: string;
  purpose: MileageTripPurpose;
  origin: string;
  destination: string;
  roundTrip: boolean;
  miles: string;
  odometerStart: string;
  odometerEnd: string;
  rateCentsPerMile: string;
  parkingAndTolls: string;
  vehicleLabel: string;
  linkedShowId: string;
  linkedClientId: string;
  taxDeductible: boolean;
  notes: string;
}
export function makeEmptyForm(): MileageFormState {
  const draft = createMileageLogDraft('Rabbit');
  return {
    dateIso: draft.dateIso,
    purpose: draft.purpose,
    origin: '',
    destination: '',
    roundTrip: true,
    miles: '',
    odometerStart: '',
    odometerEnd: '',
    rateCentsPerMile: String(DEFAULT_IRS_MILEAGE_RATE_CENTS),
    parkingAndTolls: '',
    vehicleLabel: '',
    linkedShowId: '',
    linkedClientId: '',
    taxDeductible: true,
    notes: '',
  };
}
export function logToFormState(log: MileageLog): MileageFormState {
  return {
    id: log.id,
    ...(log._rev !== undefined ? { _rev: log._rev } : {}),
    dateIso: log.dateIso,
    purpose: log.purpose,
    origin: log.origin,
    destination: log.destination,
    roundTrip: log.roundTrip,
    miles: log.miles > 0 ? String(log.miles) : '',
    odometerStart: log.odometerStart !== undefined ? String(log.odometerStart) : '',
    odometerEnd: log.odometerEnd !== undefined ? String(log.odometerEnd) : '',
    rateCentsPerMile: String(log.rateCentsPerMile),
    parkingAndTolls:
      log.parkingAndTollsCents && log.parkingAndTollsCents > 0
        ? (log.parkingAndTollsCents / 100).toFixed(2)
        : '',
    vehicleLabel: log.vehicleLabel || '',
    linkedShowId: log.linkedShowId || '',
    linkedClientId: log.linkedClientId || '',
    taxDeductible: log.taxDeductible !== false,
    notes: log.notes || '',
  };
}
