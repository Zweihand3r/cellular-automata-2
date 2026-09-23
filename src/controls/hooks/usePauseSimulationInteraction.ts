import { useCallback, useEffect, useRef } from 'react';
import { useInstrumentStore } from '../../state/useInstrumentStore';

export function usePauseSimulationInteraction() {
  const interactionActiveRef = useRef(false);
  const interactionWasPlayingRef = useRef(false);
  const beginInteraction = useCallback(() => {
    if (interactionActiveRef.current) {
      return;
    }

    const state = useInstrumentStore.getState();

    interactionActiveRef.current = true;
    interactionWasPlayingRef.current = state.isPlaying;

    if (state.isPlaying) {
      state.togglePlaying();
    }
  }, []);
  const endInteraction = useCallback(() => {
    if (!interactionActiveRef.current) {
      return;
    }

    const wasPlaying = interactionWasPlayingRef.current;

    interactionActiveRef.current = false;
    interactionWasPlayingRef.current = false;

    const state = useInstrumentStore.getState();

    if (state.isPlaying !== wasPlaying) {
      state.togglePlaying();
    }
  }, []);

  useEffect(() => endInteraction, [endInteraction]);

  return { beginInteraction, endInteraction };
}
