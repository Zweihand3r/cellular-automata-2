import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  DEFAULT_PRIMARY_COLOR,
  normalizePrimaryColor,
} from '../constants/themePresets';

export type ControlPanelScreen =
  | 'home'
  | 'rule-config'
  | 'seed-designer'
  | 'brush-designer'
  | 'pattern-catalogue'
  | 'snapshots'
  | 'randomizer'
  | 'visual-customization'
  | 'scene-editor'
  | 'controls';

export type ControlPanelMode =
  | 'undocked-full'
  | 'undocked-toolbar'
  | 'docked';

export type ControlSectionId =
  | 'simulation'
  | 'snapshots'
  | 'snapshots-saved'
  | 'snapshots-quick'
  | 'snapshots-clipboard'
  | 'snapshots-randomizer'
  | 'export'
  | 'grid'
  | 'scene'
  | 'scene-heights'
  | 'camera'
  | 'brush'
  | 'selection'
  | 'patterns'
  | 'patterns-user'
  | 'patterns-built-in'
  | 'lineages'
  | 'randomizer'
  | 'randomizer-regions'
  | 'randomizer-rule'
  | 'randomizer-seed'
  | 'randomizer-lineages'
  | 'randomizer-visual'
  | 'seed'
  | 'seed-designer-patterns'
  | 'seed-designer-presets'
  | 'volume-seed-designer-presets'
  | 'visual'
  | 'visual-age'
  | 'visual-refractory'
  | 'visual-trails'
  | 'visual-cell-sizing'
  | 'visual-effects'
  | 'visual-presets'
  | 'volume'
  | 'volume-randomizer'
  | 'volume-randomizer-rule'
  | 'volume-randomizer-seed'
  | 'volume-randomizer-visual'
  | 'volume-simulation'
  | 'volume-grid'
  | 'volume-scene'
  | 'volume-camera'
  | 'volume-rule'
  | 'volume-seed'
  | 'volume-lineages'
  | 'volume-visual'
  | 'volume-visual-age'
  | 'volume-visual-refractory'
  | 'volume-visual-trails'
  | 'volume-visual-cell-sizing'
  | 'volume-visual-presets'
  | 'volume-rule-config-moore-presets'
  | 'volume-rule-config-von-neumann-presets'
  | 'rule'
  | 'regions'
  | 'rule-config-presets'
  | 'rule-config-extended-rules'
  | 'settings';

/** Panel requests from shortcuts, consumed by ControlPanel. */
export type PanelCommandType = 'toggle' | 'shortcuts' | 'snapshot-save';

export type UiState = {
  activePanelScreen: ControlPanelScreen;
  panelCommand: { id: number; type: PanelCommandType } | null;
  snapshotNameFocusRequested: boolean;
  requestPanelCommand: (type: PanelCommandType) => void;
  requestSnapshotSave: () => void;
  setSnapshotNameFocusRequested: (requested: boolean) => void;
  collapsedSections: Record<ControlSectionId, boolean>;
  controlPanelMode: ControlPanelMode;
  isB0SafetyPauseEnabled: boolean;
  isControlPanelOpen: boolean;
  isFpsCounterVisible: boolean;
  isRegionVisualizationEnabled: boolean;
  pendingPanelScrollRestores: Partial<Record<ControlPanelScreen, number>>;
  primaryColor: string;
  consumePendingPanelScrollRestore: (screen: ControlPanelScreen) => number | undefined;
  setActivePanelScreen: (screen: ControlPanelScreen) => void;
  setB0SafetyPauseEnabled: (isEnabled: boolean) => void;
  setControlPanelMode: (mode: ControlPanelMode) => void;
  setControlPanelOpen: (isOpen: boolean) => void;
  setFpsCounterVisible: (isFpsCounterVisible: boolean) => void;
  setRegionVisualizationEnabled: (isEnabled: boolean) => void;
  setPendingPanelScrollRestore: (screen: ControlPanelScreen, scrollTop: number) => void;
  setPrimaryColor: (primaryColor: string) => void;
  collapseAllSections: () => void;
  collapseSections: (sectionIds: ControlSectionId[]) => void;
  setSectionCollapsed: (sectionId: ControlSectionId, isCollapsed: boolean) => void;
  toggleSectionCollapsed: (sectionId: ControlSectionId) => void;
};

type PersistedUiState = Partial<UiState> & {
  isControlPanelDocked?: boolean;
};

const initialCollapsedSections: Record<ControlSectionId, boolean> = {
  simulation: true,
  snapshots: true,
  'snapshots-saved': false,
  'snapshots-quick': false,
  'snapshots-clipboard': false,
  'snapshots-randomizer': false,
  export: true,
  grid: true,
  scene: true,
  'scene-heights': false,
  camera: true,
  brush: true,
  selection: false,
  patterns: false,
  'patterns-user': false,
  'patterns-built-in': false,
  lineages: true,
  randomizer: true,
  'randomizer-regions': false,
  'randomizer-rule': false,
  'randomizer-seed': false,
  'randomizer-lineages': false,
  'randomizer-visual': false,
  seed: false,
  'seed-designer-patterns': false,
  'seed-designer-presets': false,
  'volume-seed-designer-presets': false,
  visual: false,
  'visual-age': false,
  'visual-refractory': false,
  'visual-trails': false,
  'visual-cell-sizing': false,
  'visual-effects': false,
  'visual-presets': false,
  volume: false,
  'volume-randomizer': true,
  'volume-randomizer-rule': false,
  'volume-randomizer-seed': false,
  'volume-randomizer-visual': false,
  'volume-simulation': false,
  'volume-grid': false,
  'volume-scene': false,
  'volume-camera': false,
  'volume-rule': false,
  'volume-seed': false,
  'volume-lineages': false,
  'volume-visual': false,
  'volume-visual-age': false,
  'volume-visual-refractory': false,
  'volume-visual-trails': false,
  'volume-visual-cell-sizing': false,
  'volume-visual-presets': false,
  'volume-rule-config-moore-presets': false,
  'volume-rule-config-von-neumann-presets': false,
  rule: false,
  regions: true,
  'rule-config-presets': false,
  'rule-config-extended-rules': true,
  settings: true,
};

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      activePanelScreen: 'home',
      panelCommand: null,
      snapshotNameFocusRequested: false,
      requestPanelCommand: (type) =>
        set((state) => ({
          panelCommand: { id: (state.panelCommand?.id ?? 0) + 1, type },
        })),
      // Opens Snapshots with Saved expanded and its name field focused.
      requestSnapshotSave: () =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            'snapshots-saved': false,
          },
          panelCommand: { id: (state.panelCommand?.id ?? 0) + 1, type: 'snapshot-save' },
          snapshotNameFocusRequested: true,
        })),
      setSnapshotNameFocusRequested: (snapshotNameFocusRequested) =>
        set({ snapshotNameFocusRequested }),
      collapsedSections: initialCollapsedSections,
      controlPanelMode: 'undocked-full',
      isB0SafetyPauseEnabled: true,
      // First visits open the full panel so the controls are discoverable.
      isControlPanelOpen: true,
      isFpsCounterVisible: false,
      isRegionVisualizationEnabled: false,
      pendingPanelScrollRestores: {},
      primaryColor: DEFAULT_PRIMARY_COLOR,
      consumePendingPanelScrollRestore: (screen) => {
        const scrollTop = get().pendingPanelScrollRestores[screen];

        if (scrollTop === undefined) {
          return undefined;
        }

        set((state) => {
          const pendingPanelScrollRestores = { ...state.pendingPanelScrollRestores };
          delete pendingPanelScrollRestores[screen];

          return { pendingPanelScrollRestores };
        });

        return scrollTop;
      },
      setActivePanelScreen: (screen) => set({ activePanelScreen: screen }),
      setB0SafetyPauseEnabled: (isB0SafetyPauseEnabled) =>
        set({ isB0SafetyPauseEnabled }),
      setControlPanelMode: (controlPanelMode) =>
        set({
          controlPanelMode,
          ...(controlPanelMode === 'docked'
            ? { isControlPanelOpen: true }
            : {}),
        }),
      setControlPanelOpen: (isOpen) => set({ isControlPanelOpen: isOpen }),
      setFpsCounterVisible: (isFpsCounterVisible) => set({ isFpsCounterVisible }),
      setRegionVisualizationEnabled: (isRegionVisualizationEnabled) =>
        set({ isRegionVisualizationEnabled }),
      setPendingPanelScrollRestore: (screen, scrollTop) =>
        set((state) => ({
          pendingPanelScrollRestores: {
            ...state.pendingPanelScrollRestores,
            [screen]: Number.isFinite(scrollTop) ? Math.max(0, scrollTop) : 0,
          },
        })),
      setPrimaryColor: (primaryColor) => set({
        primaryColor: normalizePrimaryColor(primaryColor),
      }),
      collapseAllSections: () =>
        set({
          collapsedSections: createCollapsedSections(true),
        }),
      collapseSections: (sectionIds) =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            ...createCollapsedSectionPatch(sectionIds, true),
          },
        })),
      setSectionCollapsed: (sectionId, isCollapsed) =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            [sectionId]: isCollapsed,
          },
        })),
      toggleSectionCollapsed: (sectionId) =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            [sectionId]: !state.collapsedSections[sectionId],
          },
        })),
    }),
    {
      name: 'ca2-ui-panel-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        collapsedSections: state.collapsedSections,
        controlPanelMode: state.controlPanelMode,
        isB0SafetyPauseEnabled: state.isB0SafetyPauseEnabled,
        isFpsCounterVisible: state.isFpsCounterVisible,
        isRegionVisualizationEnabled: state.isRegionVisualizationEnabled,
        isControlPanelOpen: state.isControlPanelOpen,
        primaryColor: state.primaryColor,
      }),
      merge: (persistedState, currentState) => {
        const persistedUiState = persistedState as PersistedUiState | undefined;
        const persistedCollapsedSections = persistedUiState?.collapsedSections as
          | Partial<Record<ControlSectionId | 'draw' | 'transport', boolean>>
          | undefined;
        const {
          draw: legacyBrushCollapsed,
          transport: legacySimulationCollapsed,
          ...persistedCurrentCollapsedSections
        } = persistedCollapsedSections ?? {};
        const controlPanelMode = isControlPanelMode(
          persistedUiState?.controlPanelMode,
        )
          ? persistedUiState.controlPanelMode
          : persistedUiState?.isControlPanelDocked
            ? 'docked'
            : 'undocked-full';
        const persistedCurrentUiState = { ...persistedUiState };
        delete persistedCurrentUiState.isControlPanelDocked;

        return {
          ...currentState,
          ...persistedCurrentUiState,
          controlPanelMode,
          isB0SafetyPauseEnabled:
            typeof persistedUiState?.isB0SafetyPauseEnabled === 'boolean'
              ? persistedUiState.isB0SafetyPauseEnabled
              : currentState.isB0SafetyPauseEnabled,
          primaryColor: normalizePrimaryColor(persistedUiState?.primaryColor),
          pendingPanelScrollRestores: {},
          collapsedSections: {
            ...normalizeCollapsedSections(
              persistedCurrentCollapsedSections,
            ),
            brush:
              persistedCollapsedSections?.brush ??
              legacyBrushCollapsed ??
              initialCollapsedSections.brush,
            simulation:
              persistedCollapsedSections?.simulation ??
              legacySimulationCollapsed ??
              initialCollapsedSections.simulation,
          },
        };
      },
    },
  ),
);

function createCollapsedSections(isCollapsed: boolean): Record<ControlSectionId, boolean> {
  return Object.fromEntries(
    (Object.keys(initialCollapsedSections) as ControlSectionId[]).map((sectionId) => [
      sectionId,
      isCollapsed,
    ]),
  ) as Record<ControlSectionId, boolean>;
}

function normalizeCollapsedSections(
  collapsedSections:
    | Partial<Record<ControlSectionId, boolean>>
    | undefined,
): Record<ControlSectionId, boolean> {
  return Object.fromEntries(
    (
      Object.keys(initialCollapsedSections) as ControlSectionId[]
    ).map((sectionId) => [
      sectionId,
      typeof collapsedSections?.[sectionId] === 'boolean'
        ? collapsedSections[sectionId]
        : initialCollapsedSections[sectionId],
    ]),
  ) as Record<ControlSectionId, boolean>;
}

function createCollapsedSectionPatch(
  sectionIds: ControlSectionId[],
  isCollapsed: boolean,
): Partial<Record<ControlSectionId, boolean>> {
  return Object.fromEntries(
    sectionIds.map((sectionId) => [sectionId, isCollapsed]),
  ) as Partial<Record<ControlSectionId, boolean>>;
}

function isControlPanelMode(value: unknown): value is ControlPanelMode {
  return value === 'undocked-full'
    || value === 'undocked-toolbar'
    || value === 'docked';
}
