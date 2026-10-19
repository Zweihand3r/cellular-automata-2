import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { PatternDefinition } from '../../../../constants/patterns/patternDefinitions';
import type {
  PatternTransform,
  PatternTransformOperation,
  TransformedSourcePattern,
} from '../../../../simulation/patterns/fixedPattern';
import { PatternTransformControls } from './PatternTransformControls';
import './PatternPreview.css';

const PREVIEW_MAX_SCALE = 16;
type PatternPreviewMode = 'states' | 'coverage';
export type PatternPreviewSecondaryAction = {
  ariaControls?: string;
  expanded?: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
};

export function PatternPreviewStatus({
  error,
  onRetry,
  secondaryAction,
  loadingLabel = 'Loading pattern...',
}: {
  error: Error | null;
  onRetry?: () => void;
  secondaryAction?: PatternPreviewSecondaryAction;
  loadingLabel?: string;
}) {
  return (
    <div className={[
      'pattern-preview',
      'is-status',
      secondaryAction ? '' : 'has-no-controls',
    ].filter(Boolean).join(' ')}>
      <div
        aria-live="polite"
        className="pattern-preview-status"
        role={error ? 'alert' : 'status'}
      >
        <span>{error ? error.message : loadingLabel}</span>
        {error && onRetry && (
          <button type="button" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
      {secondaryAction && (
        <aside
          aria-label="Pattern preview controls"
          className="pattern-preview-control-rail"
        >
          <div className="pattern-preview-secondary-control">
            <button
              type="button"
              aria-controls={secondaryAction.ariaControls}
              aria-expanded={secondaryAction.expanded}
              aria-label={secondaryAction.label}
              className="pattern-preview-secondary-button"
              title={secondaryAction.label}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.icon}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

type PatternPreviewProps = {
  definition: PatternDefinition;
  mode?: PatternPreviewMode;
  pattern: TransformedSourcePattern;
  secondaryAction?: PatternPreviewSecondaryAction;
} & ({
  transform: PatternTransform;
  onTransform: (operation: PatternTransformOperation) => void;
} | {
  transform?: never;
  onTransform?: never;
});

export function PatternPreview({
  definition,
  mode = 'states',
  onTransform,
  pattern,
  secondaryAction,
  transform,
}: PatternPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ height: 0, width: 0 });
  const scale = Math.min(
    PREVIEW_MAX_SCALE,
    stageSize.width > 0 ? stageSize.width / pattern.width : 1,
    stageSize.height > 0 ? stageSize.height / pattern.height : 1,
  );

  useLayoutEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return undefined;
    }

    const updateStageSize = () => {
      const nextSize = {
        height: stage.clientHeight,
        width: stage.clientWidth,
      };

      setStageSize((currentSize) => (
        currentSize.height === nextSize.height
          && currentSize.width === nextSize.width
          ? currentSize
          : nextSize
      ));
    };

    updateStageSize();
    const resizeObserver = new ResizeObserver(updateStageSize);

    resizeObserver.observe(stage);

    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');

    if (!canvas || !context) {
      return;
    }

    const image = context.createImageData(pattern.width, pattern.height);

    for (let index = 0; index < pattern.sourceStates.length; index += 1) {
      const target = index * 4;
      const state = pattern.sourceStates[index];

      if (mode === 'coverage') {
        const value = state > 0 ? 242 : 16;

        image.data[target] = value;
        image.data[target + 1] = value;
        image.data[target + 2] = value;
      } else if (state === 1) {
        image.data[target] = 244;
        image.data[target + 1] = 247;
        image.data[target + 2] = 249;
      } else if (state > 1) {
        image.data[target] = 74;
        image.data[target + 1] = 164;
        image.data[target + 2] = 199;
      } else {
        image.data[target] = 12;
        image.data[target + 1] = 15;
        image.data[target + 2] = 18;
      }

      image.data[target + 3] = 255;
    }

    context.putImageData(image, 0, 0);
  }, [mode, pattern]);

  return (
    <div className={`pattern-preview${!onTransform && !secondaryAction ? ' has-no-controls' : ''}`}>
      <div ref={stageRef} className="pattern-preview-stage">
        <canvas
          ref={canvasRef}
          aria-label={`${definition.name} ${
            mode === 'coverage' ? 'brush mask' : 'pattern'
          } preview`}
          height={pattern.height}
          width={pattern.width}
          role="img"
          style={{
            height: `${pattern.height * scale}px`,
            width: `${pattern.width * scale}px`,
          }}
        />
      </div>
      {(onTransform || secondaryAction) && <aside
        aria-label={`${definition.name} preview controls`}
        className="pattern-preview-control-rail"
      >
        {onTransform && transform && <PatternTransformControls
          ariaLabel={`${definition.name} transform controls`}
          className="pattern-preview-control-group"
          transform={transform}
          onTransform={onTransform}
        />}
        {secondaryAction && (
          <div className="pattern-preview-secondary-control">
            <button
              type="button"
              aria-controls={secondaryAction.ariaControls}
              aria-expanded={secondaryAction.expanded}
              aria-label={secondaryAction.label}
              className="pattern-preview-secondary-button"
              title={secondaryAction.label}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.icon}
            </button>
          </div>
        )}
      </aside>}
    </div>
  );
}
