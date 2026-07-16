import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { normalizeHexColor } from '../utilities/colorUtils';

const MAX_COLOR_SWATCHES = 20;

export type ColorSwatchQueue = 'recent' | 'saved' | 'all';
export type ColorPickerModel = 'rgb' | 'hsv';

export type ColorPickerState = {
  colorModel: ColorPickerModel;
  recentColors: string[];
  savedColors: string[];
  addRecentColor: (color: string) => void;
  clearSwatches: (queue: ColorSwatchQueue) => void;
  saveColor: (color: string) => void;
  setColorModel: (colorModel: ColorPickerModel) => void;
};

export const useColorPickerStore = create<ColorPickerState>()(
  persist(
    (set) => ({
      colorModel: 'rgb',
      recentColors: [],
      savedColors: [],
      addRecentColor: (color) => {
        set((state) => ({
          recentColors: pushColor(state.recentColors, color),
        }));
      },
      clearSwatches: (queue) => {
        set((state) => ({
          recentColors: queue === 'recent' || queue === 'all'
            ? []
            : state.recentColors,
          savedColors: queue === 'saved' || queue === 'all'
            ? []
            : state.savedColors,
        }));
      },
      saveColor: (color) => {
        set((state) => ({
          savedColors: pushColor(state.savedColors, color),
        }));
      },
      setColorModel: (colorModel) => {
        set({ colorModel });
      },
    }),
    {
      name: 'ca2-color-picker-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        colorModel: state.colorModel,
        recentColors: state.recentColors,
        savedColors: state.savedColors,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<ColorPickerState> | undefined;

        return {
          ...currentState,
          colorModel: persisted?.colorModel === 'hsv' ? 'hsv' : 'rgb',
          recentColors: sanitizeColorQueue(persisted?.recentColors),
          savedColors: sanitizeColorQueue(persisted?.savedColors),
        };
      },
    },
  ),
);

function pushColor(colors: string[], color: string) {
  const normalized = normalizeHexColor(color);

  if (!normalized) {
    return colors;
  }

  return [...colors.filter((candidate) => candidate !== normalized), normalized].slice(
    -MAX_COLOR_SWATCHES,
  );
}

function sanitizeColorQueue(colors: unknown) {
  if (!Array.isArray(colors)) {
    return [];
  }

  return colors.reduce<string[]>((queue, color) => {
    return typeof color === 'string' ? pushColor(queue, color) : queue;
  }, []);
}
