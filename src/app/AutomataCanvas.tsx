import { useMemo } from 'react';
import { useAutomataEngine } from '../simulation/engine/useAutomataEngine';
import { createRuleMasks } from '../simulation/rules/lifeLikeRule';
import { useInstrumentStore } from '../state/useInstrumentStore';

export function AutomataCanvas() {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const resetToken = useInstrumentStore((state) => state.resetToken);
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const rule = useInstrumentStore((state) => state.rule);
  const setGridMetrics = useInstrumentStore((state) => state.setGridMetrics);
  const ruleMasks = useMemo(() => createRuleMasks(rule), [rule]);

  const canvasRef = useAutomataEngine({
    cellSize,
    isPlaying,
    onGridMetricsChange: setGridMetrics,
    resetToken,
    ruleMasks,
    speed,
    wrapGrid,
  });

  return (
    <section className="canvas-stage" aria-label="Living cellular automata canvas">
      <canvas
        ref={canvasRef}
        className="automata-canvas"
        aria-label="Shader-rendered cellular automata grid"
      />
    </section>
  );
}
