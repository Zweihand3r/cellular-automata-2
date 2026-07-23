import {
  DEFAULT_IS_PLAYING,
  DEFAULT_SPEED_STEPS_PER_SECOND,
} from '../../constants/defaults';
import { clampInteger } from '../../utilities/numberUtils';
import type {
  InstrumentSliceCreator,
  TransportSlice,
} from './instrumentTypes';

export const createTransportSlice: InstrumentSliceCreator<TransportSlice> = (
  set,
) => ({
  isPlaying: DEFAULT_IS_PLAYING,
  speed: DEFAULT_SPEED_STEPS_PER_SECOND,
  stepToken: 0,
  burstToken: 0,
  burstSteps: 25,
  togglePlaying: () => {
    set((state) => {
      if (state.seedDesignerPreviewActive) {
        return state;
      }

      return { isPlaying: !state.isPlaying };
    });
  },
  stepOnce: () => {
    set((state) => {
      if (state.isPlaying || state.seedDesignerPreviewActive) {
        return state;
      }

      return { stepToken: state.stepToken + 1 };
    });
  },
  burst: () => {
    set((state) => {
      if (state.isPlaying || state.seedDesignerPreviewActive) {
        return state;
      }

      return { burstToken: state.burstToken + 1 };
    });
  },
  setBurstSteps: (burstSteps) => {
    set({ burstSteps: clampBurstSteps(burstSteps) });
  },
  setSpeed: (speed) => {
    set({ speed });
  },
});

function clampBurstSteps(steps: number) {
  return clampInteger(steps, 1, 500);
}
