import { useState } from 'react';
import type { PointerEvent } from 'react';
import { cellSizingValue } from '../../../../simulation/shaders/cellSizing';
import { clamp, roundToStep } from '../../../../utilities/numberUtils';
import { CompactNumericInput } from '../../ui/CompactNumericInput';
import {
  handlesToProfile,
  profileToHandles,
  type CellMotionHandles,
  type CellMotionPhase,
  type CellMotionProfileValue,
  type CellMotionRange,
} from './cellMotionCurve';
import './CellMotionCurveEditor.css';

export type CellMotionCurveEditorProps = {
  label: string;
  profile: CellMotionProfileValue;
  range: CellMotionRange;
  phase: CellMotionPhase;
  disabled?: boolean;
  /** Numeric fields under the chart; keyboard access stays on the handles. */
  showValueInputs?: boolean;
  onChange: (profile: CellMotionProfileValue) => void;
};

type HandleKey = 'start' | 'end' | 'base' | 'peak';

type LogicalHandle = {
  key: HandleKey;
  name: string;
  value: number;
  phases: number[];
};

const VIEW_WIDTH = 240;
const VIEW_HEIGHT = 100;
const PLOT_LEFT = 28;
const PLOT_RIGHT = 234;
const PLOT_TOP = 6;
const PLOT_BOTTOM = 82;
const LABEL_Y = 96;
const AFTER_STRIP_SHARE = 0.2;
const CURVE_SAMPLES = 48;
const FILL_SAMPLE_COUNT = 8;
const SNAP_DISTANCE_PX = 4;
const SAMPLE_PHASES = Array.from(
  { length: FILL_SAMPLE_COUNT },
  (_, index) => index / (FILL_SAMPLE_COUNT - 1),
);

export function CellMotionCurveEditor({
  label,
  profile,
  range,
  phase,
  disabled = false,
  showValueInputs = true,
  onChange,
}: CellMotionCurveEditorProps) {
  const [drag, setDrag] = useState<HandleKey | null>(null);
  const [focusedKey, setFocusedKey] = useState<HandleKey | null>(null);
  const handles = profileToHandles(profile);
  const logicalHandles = getLogicalHandles(handles);
  const phaseEnd = phase.kind === 'continuous'
    ? PLOT_LEFT + (PLOT_RIGHT - PLOT_LEFT) * (1 - AFTER_STRIP_SHARE)
    : PLOT_RIGHT;
  const toX = (value: number) => PLOT_LEFT + (phaseEnd - PLOT_LEFT) * value;
  const toY = (value: number) => (
    PLOT_BOTTOM - (PLOT_BOTTOM - PLOT_TOP) * clamp(value / range.max, 0, 1)
  );
  const valueAt = (value: number) => cellSizingValue(
    profile.mode,
    profile.minimum,
    profile.maximum,
    value,
  );
  const muted = phase.kind === 'countdown' && phase.stateCount === 0;

  const commit = (nextHandles: CellMotionHandles) => {
    const next = handlesToProfile(nextHandles);

    if (
      next.mode !== profile.mode
      || next.minimum !== profile.minimum
      || next.maximum !== profile.maximum
    ) {
      onChange(next);
    }
  };

  const setHandleValue = (key: HandleKey, rawValue: number, snapTo?: number) => {
    const value = snapTo ?? roundToStep(clamp(rawValue, range.min, range.max), range.step);

    if (handles.shape === 'pulse') {
      commit(key === 'peak'
        ? { shape: 'pulse', base: Math.min(handles.base, value), peak: value }
        : { shape: 'pulse', base: Math.min(value, handles.peak), peak: handles.peak });
      return;
    }

    commit(key === 'start'
      ? { shape: 'ramp', start: value, end: handles.end }
      : { shape: 'ramp', start: handles.start, end: value });
  };

  const getSvgPoint = (event: PointerEvent<SVGSVGElement>) => {
    const matrix = event.currentTarget.getScreenCTM();

    if (!matrix) {
      return null;
    }

    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );

    return { x: point.x, y: point.y };
  };

  const dragTo = (event: PointerEvent<SVGSVGElement>, key: HandleKey) => {
    const point = getSvgPoint(event);

    if (!point) {
      return;
    }

    const plotHeight = PLOT_BOTTOM - PLOT_TOP;
    const rawValue = ((PLOT_BOTTOM - point.y) / plotHeight) * range.max;

    let snapTo: number | undefined;

    if (handles.shape === 'ramp') {
      const otherValue = key === 'start' ? handles.end : handles.start;
      const otherY = PLOT_BOTTOM - plotHeight * clamp(otherValue / range.max, 0, 1);
      const unitsPerPixel = VIEW_WIDTH / Math.max(1, event.currentTarget.clientWidth);

      if (Math.abs(point.y - otherY) <= SNAP_DISTANCE_PX * unitsPerPixel) {
        snapTo = otherValue;
      }
    }

    setHandleValue(key, rawValue, snapTo);
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (disabled || event.button !== 0) {
      return;
    }

    const point = getSvgPoint(event);

    if (!point) {
      return;
    }

    const nearest = findNearestHandle(logicalHandles, point, toX, toY);

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag(nearest.key);
    dragTo(event, nearest.key);
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (drag && event.currentTarget.hasPointerCapture(event.pointerId)) {
      dragTo(event, drag);
    }
  };

  const endDrag = (event: PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    setDrag(null);
  };

  const classes = [
    'cell-motion-curve',
    disabled ? 'is-disabled' : '',
    muted ? 'is-muted' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      <svg
        aria-hidden="true"
        className="cell-motion-curve-chart"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        onLostPointerCapture={() => setDrag(null)}
        onPointerCancel={endDrag}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
      >
        {range.min > 0 && (
          <rect
            className="cell-motion-curve-floor"
            x={PLOT_LEFT}
            y={toY(range.min)}
            width={PLOT_RIGHT - PLOT_LEFT}
            height={PLOT_BOTTOM - toY(range.min)}
          />
        )}
        {[0.25, 0.5, 0.75, 1].map((share) => (
          <line
            key={share}
            className="cell-motion-curve-grid"
            x1={PLOT_LEFT}
            x2={PLOT_RIGHT}
            y1={toY(range.max * share)}
            y2={toY(range.max * share)}
          />
        ))}
        <line
          className="cell-motion-curve-axis"
          x1={PLOT_LEFT}
          x2={PLOT_RIGHT}
          y1={PLOT_BOTTOM}
          y2={PLOT_BOTTOM}
        />
        {[0.5, 1].map((share) => (
          <text
            key={share}
            className="cell-motion-curve-label"
            textAnchor="end"
            x={PLOT_LEFT - 8}
            y={toY(range.max * share) + 3}
          >
            {formatAxisValue(range.max * share)}
          </text>
        ))}

        {phase.kind === 'continuous' && (
          <>
            <line
              className="cell-motion-curve-divider"
              x1={phaseEnd}
              x2={phaseEnd}
              y1={PLOT_TOP}
              y2={PLOT_BOTTOM}
            />
            <path
              className="cell-motion-curve-after"
              d={buildCurvePath(1, 1 / (1 - AFTER_STRIP_SHARE), toX, (value) => (
                toY(valueAt(phase.loop ? value - 1 : 1))
              ))}
            />
          </>
        )}

        <path
          className="cell-motion-curve-line"
          d={buildCurvePath(0, 1, toX, (value) => toY(valueAt(value)))}
        />

        {logicalHandles.flatMap((handle) => handle.phases.map((value) => (
          <rect
            key={`${handle.key}-${value}`}
            className={[
              'cell-motion-curve-handle',
              drag === handle.key ? 'is-active' : '',
              focusedKey === handle.key ? 'is-focused' : '',
            ].filter(Boolean).join(' ')}
            height={9}
            rx={2.5}
            width={9}
            x={toX(value) - 4.5}
            y={toY(handle.value) - 4.5}
          />
        )))}

        <text
          className="cell-motion-curve-label"
          textAnchor="start"
          x={PLOT_LEFT}
          y={LABEL_Y}
        >
          {phase.startLabel}
        </text>
        <text
          className="cell-motion-curve-label"
          textAnchor={phase.kind === 'continuous' ? 'middle' : 'end'}
          x={phaseEnd}
          y={LABEL_Y}
        >
          {phase.endLabel}
        </text>
        {phase.kind === 'continuous' && (
          <text
            className="cell-motion-curve-label"
            textAnchor="end"
            x={PLOT_RIGHT}
            y={LABEL_Y}
          >
            {phase.loop ? 'Loops' : 'Holds'}
          </text>
        )}
      </svg>

      {logicalHandles.map((handle) => (
        <input
          key={handle.key}
          aria-label={`${label} ${handle.name.toLowerCase()} ${range.label}`}
          aria-valuetext={`${formatValue(handle.value)}${range.suffix}`}
          className="cell-motion-curve-accessible-input"
          disabled={disabled}
          max={range.max}
          min={range.min}
          step={range.step}
          type="range"
          value={handle.value}
          onBlur={() => setFocusedKey(null)}
          onChange={(event) => setHandleValue(handle.key, Number(event.currentTarget.value))}
          onFocus={(event) => {
            setFocusedKey(event.currentTarget.matches(':focus-visible') ? handle.key : null);
          }}
        />
      ))}

      {showValueInputs && (
        <div className="cell-motion-curve-values">
          {logicalHandles.map((handle) => (
            <label key={handle.key} className="cell-motion-curve-value">
              <span>{handle.name}</span>
              <CompactNumericInput
                aria-label={`${label} ${handle.name.toLowerCase()} ${range.label} value`}
                disabled={disabled}
                max={range.max}
                min={range.min}
                step={range.step}
                suffix={range.suffix}
                value={handle.value}
                onChange={(value) => setHandleValue(handle.key, value)}
              />
            </label>
          ))}
        </div>
      )}

      {range.kind === 'fill' && !muted && (
        <div aria-hidden="true" className="cell-motion-curve-samples">
          {SAMPLE_PHASES.map((value) => {
            const size = `${clamp(valueAt(value) / range.max, 0, 1) * 100}%`;

            return (
              <span key={value} className="cell-motion-curve-sample">
                <span style={{ width: size, height: size }} />
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getLogicalHandles(handles: CellMotionHandles): LogicalHandle[] {
  if (handles.shape === 'pulse') {
    return [
      { key: 'base', name: 'Base', value: handles.base, phases: [0, 1] },
      { key: 'peak', name: 'Peak', value: handles.peak, phases: [0.5] },
    ];
  }

  return [
    { key: 'start', name: 'Start', value: handles.start, phases: [0] },
    { key: 'end', name: 'End', value: handles.end, phases: [1] },
  ];
}

function findNearestHandle(
  handles: LogicalHandle[],
  point: { x: number; y: number },
  toX: (value: number) => number,
  toY: (value: number) => number,
) {
  let nearest = handles[0];
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const handle of handles) {
    for (const value of handle.phases) {
      const distance = Math.hypot(toX(value) - point.x, toY(handle.value) - point.y);

      if (distance < nearestDistance) {
        nearest = handle;
        nearestDistance = distance;
      }
    }
  }

  return nearest;
}

function buildCurvePath(
  from: number,
  to: number,
  toX: (value: number) => number,
  toY: (value: number) => number,
) {
  let path = '';

  for (let index = 0; index <= CURVE_SAMPLES; index += 1) {
    const value = from + ((to - from) * index) / CURVE_SAMPLES;
    path += `${index === 0 ? 'M' : 'L'}${toX(value).toFixed(2)} ${toY(value).toFixed(2)}`;
  }

  return path;
}

function formatValue(value: number) {
  return Number(value.toFixed(2)).toString();
}

function formatAxisValue(value: number) {
  return Number(value.toFixed(1)).toString();
}
