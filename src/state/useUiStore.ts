import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_PRIMARY_COLOR } from '../constants/themePresets';

export type ControlPanelScreen =
  | 'home'
  | 'rule-config'
  | 'seed-designer'
  | 'brush-designer'
  | 'snapshots'
  | 'randomizer'
  | 'visual-customization'
  | 'controls';

export type ControlSectionId =
  | 'transport'
  | 'snapshots'
  | 'snapshots-saved'
  | 'snapshots-quick'
  | 'snapshots-randomizer'
  | 'grid'
  | 'planet'
  | 'draw'
  | 'lineages'
  | 'randomizer'
  | 'randomizer-rule'
  | 'randomizer-seed'
  | 'randomizer-visual'
  | 'seed'
  | 'visual'
  | 'visual-lifecycle-age'
  | 'visual-lifecycle-decay'
  | 'rule'
  | 'rule-config-presets'
  | 'settings';

export type UiState = {
  activePanelScreen: ControlPanelScreen;
  collapsedSections: Record<ControlSectionId, boolean>;
  isControlPanelDocked: boolean;
  isControlPanelOpen: boolean;
  isFpsCounterVisible: boolean;
  primaryColor: string;
  setActivePanelScreen: (screen: ControlPanelScreen) => void;
  setControlPanelDocked: (isDocked: boolean) => void;
  setControlPanelOpen: (isOpen: boolean) => void;
  setFpsCounterVisible: (isFpsCounterVisible: boolean) => void;
  setPrimaryColor: (primaryColor: string) => void;
  setSectionCollapsed: (sectionId: ControlSectionId, isCollapsed: boolean) => void;
  toggleControlPanelDocked: () => void;
  toggleSectionCollapsed: (sectionId: ControlSectionId) => void;
};

const initialCollapsedSections: Record<ControlSectionId, boolean> = {
  transport: true,
  snapshots: true,
  'snapshots-saved': false,
  'snapshots-quick': false,
  'snapshots-randomizer': false,
  grid: true,
  planet: false,
  draw: true,
  lineages: true,
  randomizer: true,
  'randomizer-rule': false,
  'randomizer-seed': false,
  'randomizer-visual': false,
  seed: true,
  visual: false,
  'visual-lifecycle-age': false,
  'visual-lifecycle-decay': false,
  rule: false,
  'rule-config-presets': false,
  settings: true,
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      activePanelScreen: 'home',
      collapsedSections: initialCollapsedSections,
      isControlPanelDocked: false,
      isControlPanelOpen: false,
      isFpsCounterVisible: false,
      primaryColor: DEFAULT_PRIMARY_COLOR,
      setActivePanelScreen: (screen) => set({ activePanelScreen: screen }),
      setControlPanelDocked: (isDocked) =>
        set({
          isControlPanelDocked: isDocked,
          ...(isDocked ? { isControlPanelOpen: true } : {}),
        }),
      setControlPanelOpen: (isOpen) => set({ isControlPanelOpen: isOpen }),
      setFpsCounterVisible: (isFpsCounterVisible) => set({ isFpsCounterVisible }),
      setPrimaryColor: (primaryColor) => set({ primaryColor }),
      setSectionCollapsed: (sectionId, isCollapsed) =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            [sectionId]: isCollapsed,
          },
        })),
      toggleControlPanelDocked: () =>
        set((state) => {
          const isControlPanelDocked = !state.isControlPanelDocked;

          return {
            isControlPanelDocked,
            ...(isControlPanelDocked ? { isControlPanelOpen: true } : {}),
          };
        }),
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
        isFpsCounterVisible: state.isFpsCounterVisible,
        isControlPanelDocked: state.isControlPanelDocked,
        isControlPanelOpen: state.isControlPanelOpen,
        primaryColor: state.primaryColor,
      }),
      merge: (persistedState, currentState) => {
        const persistedUiState = persistedState as Partial<UiState> | undefined;

        return {
          ...currentState,
          ...persistedUiState,
          collapsedSections: {
            ...initialCollapsedSections,
            ...persistedUiState?.collapsedSections,
            snapshots: true,
          },
        };
      },
    },
  ),
);
