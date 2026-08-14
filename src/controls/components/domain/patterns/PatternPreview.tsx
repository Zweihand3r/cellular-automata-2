import {
  FlipHorizontal2,
  FlipVertical2,
  Maximize2,
  Minus,
  Plus,
  RefreshCcw,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { PatternDefinition } from '../../../../constants/patterns/patternDefinitions';
import type { DecodedPattern } from '../../../../simulation/patterns/decodePatternRle';
import {
  ButtonGroup,
  ButtonGroupButton,
} from '../../ui/ButtonGroup';
import './PatternPreview.css';

const PREVIEW_MAX_HEIGHT = 166;
const PREVIEW_MAX_SCALE = 16;
const PREVIEW_MAX_WIDTH = 232;
type PatternPreviewProps = {
  definition: PatternDefinition;
  pattern: DecodedPattern;
};

export function PatternPreview({
  definition,
  pattern,
}: PatternPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scale = Math.min(
    PREVIEW_MAX_SCALE,
    PREVIEW_MAX_WIDTH / pattern.width,
    PREVIEW_MAX_HEIGHT / pattern.height,
  );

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

      if (state === 1) {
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
  }, [pattern]);

  return (
    <div className="pattern-preview">
      <div className="pattern-preview-stage">
        <canvas
          ref={canvasRef}
          aria-label={`${definition.name} pattern preview`}
          height={pattern.height}
          width={pattern.width}
          role="img"
          style={{
            height: `${pattern.height * scale}px`,
            width: `${pattern.width * scale}px`,
          }}
        />
      </div>
      <aside
        aria-label={`${definition.name} preview controls`}
        className="pattern-preview-control-rail"
      >
        <ButtonGroup
          ariaLabel={`${definition.name} transform controls`}
          className="pattern-preview-control-group"
          sizing="content"
        >
          <ButtonGroupButton
            aria-label={`Rotate ${definition.name} counterclockwise`}
            icon={<RotateCcw aria-hidden="true" />}
            title="Rotate counterclockwise"
          />
          <ButtonGroupButton
            aria-label={`Rotate ${definition.name} clockwise`}
            icon={<RotateCw aria-hidden="true" />}
            title="Rotate clockwise"
          />
          <ButtonGroupButton
            aria-label={`Flip ${definition.name} horizontally`}
            icon={<FlipHorizontal2 aria-hidden="true" />}
            title="Flip horizontally"
          />
          <ButtonGroupButton
            aria-label={`Flip ${definition.name} vertically`}
            icon={<FlipVertical2 aria-hidden="true" />}
            title="Flip vertically"
          />
          <ButtonGroupButton
            aria-label={`Reset ${definition.name} transform`}
            disabled
            icon={<RefreshCcw aria-hidden="true" />}
            title="Reset transform"
          />
        </ButtonGroup>
        <span aria-hidden="true" className="pattern-preview-control-divider" />
        <ButtonGroup
          ariaLabel={`${definition.name} zoom controls`}
          className="pattern-preview-control-group"
          sizing="content"
        >
          <ButtonGroupButton
            aria-label={`Zoom in on ${definition.name}`}
            icon={<Plus aria-hidden="true" />}
            title="Zoom in"
          />
          <ButtonGroupButton
            aria-label={`Zoom out from ${definition.name}`}
            icon={<Minus aria-hidden="true" />}
            title="Zoom out"
          />
          <ButtonGroupButton
            aria-label={`Fit ${definition.name} in preview`}
            icon={<Maximize2 aria-hidden="true" />}
            title="Fit preview"
          />
        </ButtonGroup>
      </aside>
    </div>
  );
}
