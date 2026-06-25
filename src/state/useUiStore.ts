import { create } from 'zustand';

export type ControlPanelScreen =
  | 'home'
  | 'rule-presets'
  | 'seed-designer'
  | 'brush-designer'
  | 'visual-customization'
  | 'controls';

export type ControlSectionId =
  | 'transport'
  | 'grid'
  | 'planet'
  | 'draw'
  | 'lineages'
  | 'seed'
  | 'visual'
  | 'rule'
  | 'settings';

export type UiState = {
  activePanelScreen: ControlPanelScreen;
  collapsedSections: Record<ControlSectionId, boolean>;
  isControlPanelDocked: boolean;
  setActivePanelScreen: (screen: ControlPanelScreen) => void;
  setControlPanelDocked: (isDocked: boolean) => void;
  setSectionCollapsed: (sectionId: ControlSectionId, isCollapsed: boolean) => void;
  toggleControlPanelDocked: () => void;
  toggleSectionCollapsed: (sectionId: ControlSectionId) => void;
};

const initialCollapsedSections: Record<ControlSectionId, boolean> = {
  transport: true,
  grid: true,
  planet: false,
  draw: true,
  lineages: false,
  seed: true,
  visual: false,
  rule: false,
  settings: true,
};

export const useUiStore = create<UiState>((set) => ({
  activePanelScreen: 'home',
  collapsedSections: initialCollapsedSections,
  isControlPanelDocked: false,
  setActivePanelScreen: (screen) => set({ activePanelScreen: screen }),
  setControlPanelDocked: (isDocked) => set({ isControlPanelDocked: isDocked }),
  setSectionCollapsed: (sectionId, isCollapsed) =>
    set((state) => ({
      collapsedSections: {
        ...state.collapsedSections,
        [sectionId]: isCollapsed,
      },
    })),
  toggleControlPanelDocked: () =>
    set((state) => ({ isControlPanelDocked: !state.isControlPanelDocked })),
  toggleSectionCollapsed: (sectionId) =>
    set((state) => ({
      collapsedSections: {
        ...state.collapsedSections,
        [sectionId]: !state.collapsedSections[sectionId],
      },
    })),
}));
