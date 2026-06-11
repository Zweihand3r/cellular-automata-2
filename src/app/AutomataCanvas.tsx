import { useAutomataEngine } from '../simulation/engine/useAutomataEngine';
import type { GridMetrics } from '../simulation/engine/AutomataEngine';

export type AutomataCanvasProps = {
  isPlaying: boolean;
  speed: number;
  resetToken: number;
  cellSize: number;
  wrapGrid: boolean;
  onGridMetricsChange: (metrics: GridMetrics) => void;
};

export function AutomataCanvas(props: AutomataCanvasProps) {
  const canvasRef = useAutomataEngine(props);

  return (
    <canvas
      ref={canvasRef}
      className="automata-canvas"
      aria-label="Shader-rendered cellular automata grid"
    />
  );
}
