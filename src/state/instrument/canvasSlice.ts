import type {
  CanvasSlice,
  InstrumentSliceCreator,
} from './instrumentTypes';

export const createCanvasSlice: InstrumentSliceCreator<CanvasSlice> = (
  set,
  get,
) => ({
  activeCanvasTool: 'none',
  clearToken: 0,
  canvasTransformToken: 0,
  canvasTransformType: 'invert',
  setActiveCanvasTool: (activeCanvasTool) => {
    set({ activeCanvasTool });
  },
  toggleCanvasTool: (tool) => {
    set((state) => ({
      activeCanvasTool: state.activeCanvasTool === tool ? 'none' : tool,
    }));
  },
  clearCanvas: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
  },
  invertCanvas: () => {
    get().transformCanvas('invert');
  },
  transformCanvas: (transformType) => {
    set((state) => ({
      canvasTransformToken: state.canvasTransformToken + 1,
      canvasTransformType: transformType,
    }));
  },
});
