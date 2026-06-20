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
  | 'draw'
  | 'seed'
  | 'visual'
  | 'rule'
  | 'settings';

export type UiState = {
  activePanelScreen: ControlPanelScreen;
  collapsedSections: Record<ControlSectionId, boolean>;
  setActivePanelScreen: (screen: ControlPanelScreen) => void;
  setSectionCollapsed: (sectionId: ControlSectionId, isCollapsed: boolean) => void;
  toggleSectionCollapsed: (sectionId: ControlSectionId) => void;
};

const initialCollapsedSections: Record<ControlSectionId, boolean> = {
  transport: true,
  grid: true,
  draw: true,
  seed: true,
  visual: false,
  rule: false,
  settings: true,
};

export const useUiStore = create<UiState>((set) => ({
  activePanelScreen: 'home',
  collapsedSections: initialCollapsedSections,
  setActivePanelScreen: (screen) => set({ activePanelScreen: screen }),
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
}));
