import { useEffect, useRef } from 'react';
import { MAX_FRAME_DELTA_MS, MAX_STEPS_PER_FRAME } from '../../constants/defaults';
import { AutomataEngine, type EngineVisualSettings, type GridMetrics } from './AutomataEngine';
import type { RuleMasks } from '../rules/lifeLikeRule';
import type { SeedSettings } from '../seeding/seedTypes';

const BURST_STEPS_PER_FRAME = 20;

export type AutomataControls = {
  isPlaying: boolean;
  speed: number;
  stepToken: number;
  burstToken: number;
  burstSteps: number;
  seedApplyToken: number;
  clearToken: number;
  cellSize: number;
  wrapGrid: boolean;
  ruleMasks: RuleMasks;
  visualSettings: EngineVisualSettings;
  seedSettings: SeedSettings;
  onGridMetricsChange?: (metrics: GridMetrics) => void;
};

export function useAutomataEngine({
  isPlaying,
  speed,
  stepToken,
  burstToken,
  burstSteps,
  seedApplyToken,
  clearToken,
  cellSize,
  wrapGrid,
  ruleMasks,
  visualSettings,
  seedSettings,
  onGridMetricsChange,
}: AutomataControls) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AutomataEngine | null>(null);
  const frameRef = useRef<number | null>(null);
  const burstFrameRef = useRef<number | null>(null);
  const controlsRef = useRef({ isPlaying, speed });
  const burstStepsRef = useRef(burstSteps);
  const wrapGridRef = useRef(wrapGrid);
  const ruleMasksRef = useRef(ruleMasks);
  const visualSettingsRef = useRef(visualSettings);
  const seedSettingsRef = useRef(seedSettings);

  useEffect(() => {
    controlsRef.current = { isPlaying, speed };
  }, [isPlaying, speed]);

  useEffect(() => {
    burstStepsRef.current = burstSteps;
  }, [burstSteps]);

  useEffect(() => {
    wrapGridRef.current = wrapGrid;
  }, [wrapGrid]);

  useEffect(() => {
    ruleMasksRef.current = ruleMasks;
  }, [ruleMasks]);

  useEffect(() => {
    visualSettingsRef.current = visualSettings;
  }, [visualSettings]);

  useEffect(() => {
    seedSettingsRef.current = seedSettings;
  }, [seedSettings]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const engine = new AutomataEngine({
      canvas,
      cellSize,
      wrapGrid: wrapGridRef.current,
      ruleMasks: ruleMasksRef.current,
      seedSettings: seedSettingsRef.current,
      visualSettings: visualSettingsRef.current,
      onGridMetricsChange,
    });
    engineRef.current = engine;

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
    });
    resizeObserver.observe(canvas);

    let lastTime = performance.now();
    let elapsed = 0;
    const tick = (time: number) => {
      const { isPlaying: playing, speed: stepsPerSecond } = controlsRef.current;
      const stepDuration = 1000 / stepsPerSecond;
      const delta = time - lastTime;
      lastTime = time;

      if (playing) {
        elapsed = delta > MAX_FRAME_DELTA_MS ? 0 : elapsed + delta;
        let steps = 0;

        while (elapsed >= stepDuration && steps < MAX_STEPS_PER_FRAME) {
          engine.step();
          elapsed -= stepDuration;
          steps += 1;
        }
      } else {
        elapsed = 0;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    const resetTiming = () => {
      lastTime = performance.now();
      elapsed = 0;
    };

    document.addEventListener('visibilitychange', resetTiming);
    window.addEventListener('focus', resetTiming);
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      if (burstFrameRef.current !== null) {
        cancelAnimationFrame(burstFrameRef.current);
      }

      document.removeEventListener('visibilitychange', resetTiming);
      window.removeEventListener('focus', resetTiming);
      resizeObserver.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [cellSize, onGridMetricsChange]);

  useEffect(() => {
    engineRef.current?.setWrapGrid(wrapGrid);
  }, [wrapGrid]);

  useEffect(() => {
    engineRef.current?.setRuleMasks(ruleMasks);
  }, [ruleMasks]);

  useEffect(() => {
    engineRef.current?.setVisualSettings(visualSettings);
  }, [visualSettings]);

  useEffect(() => {
    if (stepToken > 0 && !controlsRef.current.isPlaying) {
      engineRef.current?.step();
    }
  }, [stepToken]);

  useEffect(() => {
    if (burstToken <= 0 || controlsRef.current.isPlaying) {
      return undefined;
    }

    if (burstFrameRef.current !== null) {
      cancelAnimationFrame(burstFrameRef.current);
    }

    let remainingSteps = burstStepsRef.current;

    const runBurstChunk = () => {
      const engine = engineRef.current;

      if (!engine || controlsRef.current.isPlaying) {
        burstFrameRef.current = null;
        return;
      }

      const stepsThisFrame = Math.min(BURST_STEPS_PER_FRAME, remainingSteps);

      for (let step = 0; step < stepsThisFrame; step += 1) {
        engine.step();
      }

      remainingSteps -= stepsThisFrame;

      if (remainingSteps > 0) {
        burstFrameRef.current = requestAnimationFrame(runBurstChunk);
        return;
      }

      burstFrameRef.current = null;
    };

    runBurstChunk();

    return () => {
      if (burstFrameRef.current !== null) {
        cancelAnimationFrame(burstFrameRef.current);
        burstFrameRef.current = null;
      }
    };
  }, [burstToken]);

  useEffect(() => {
    if (seedApplyToken > 0) {
      engineRef.current?.applySeed(seedSettingsRef.current);
    }
  }, [seedApplyToken]);

  useEffect(() => {
    if (clearToken > 0) {
      engineRef.current?.clear();
    }
  }, [clearToken]);

  return canvasRef;
}
