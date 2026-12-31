/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Metadata describing the Economics & Margin Ledger Plugin package.
 * PART 2 — FOR AI / DEVELOPERS: Compiled entry metadata exported by `@askkim/pedigree-economics`.
 */

export interface PluginPackageManifest {
  readonly packageName: string;
  readonly version: string;
  readonly moduleId: string;
  readonly kind: 'route-cluster' | 'panel';
  readonly title: string;
  readonly defaultStatus: 'hidden';
  readonly hostDependencies: readonly string[];
  readonly sourceFileCount: number;
  readonly sourceFiles: readonly string[];
}

export const PLUGIN_MANIFEST: PluginPackageManifest = Object.freeze({
  packageName: '@askkim/pedigree-economics',
  version: '0.1.0-alpha.3',
  moduleId: 'economics',
  kind: 'route-cluster',
  title: 'Economics & Margin Ledger Plugin',
  defaultStatus: 'hidden',
  hostDependencies: Object.freeze([
  "@askkim/pedigree-host",
  "@app/ModuleHider",
  "@app/ports/imageOptimizer",
  "@domain/inputSanitization",
  "@domain/models",
  "@hooks/workspaceStore/storeFacades"
]),
  sourceFileCount: 8,
  sourceFiles: Object.freeze([
  "src/components/EconomicsLedgerScreen.tsx",
  "src/components/routes/economics.tsx",
  "src/domain/economicsLedger.ts",
  "src/domain/economicsLedger/feed.ts",
  "src/domain/economicsLedger/margins.ts",
  "src/domain/economicsLedger/output.ts",
  "src/domain/economicsLedger/shared.ts",
  "src/domain/economicsLedger/summaries.ts"
]),
});
