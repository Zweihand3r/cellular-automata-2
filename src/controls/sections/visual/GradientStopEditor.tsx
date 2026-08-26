import { CopyPlus, EllipsisVertical, Shuffle, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { KeyboardEvent } from 'react';
import {
  GRADIENT_TIMING_PRESETS,
  type AgeGradientStop,
  type GradientTimingPresetId,
} from '../../../constants/visualPresets';
import {
  sortGradientStopsByPosition,
  type GradientStopsUpdater,
} from '../../../utilities/gradientUtils';
import { Button } from '../../components/ui/Button';
import { ColorPicker } from '../../components/ui/color-picker/ColorPicker';
import {
  ControlPopover,
  type ControlPopoverGroup,
} from '../../components/ui/control-popover/ControlPopover';
import { PopoverButton } from '../../components/ui/PopoverButton';
import {
  PopoverControlCluster,
  PopoverSection,
} from '../../components/ui/PopoverSection';
import { Slider } from '../../components/ui/Slider';
import { useGradientStopRows } from './useGradientStopRows';
import './GradientStopEditor.css';

const rowTransition = {
  duration: 0.2,
  ease: 'easeOut' as const,
};

const instantTransition = { duration: 0 };

export type GradientStopEditorProps = {
  gradientAriaLabel?: string;
  stops: AgeGradientStop[];
  title: string;
  addStop: () => void;
  applyTimingPreset: (timingPresetId: GradientTimingPresetId) => void;
  randomizeStopColors?: () => void;
  removeStop: (index: number) => void;
  updateStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  updateStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
};

export function GradientStopEditor({
  addStop,
  applyTimingPreset,
  gradientAriaLabel,
  randomizeStopColors,
  removeStop,
  stops,
  title,
  updateStop,
  updateStops,
}: GradientStopEditorProps) {
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion ? instantTransition : rowTransition;
  const {
    canAddStop,
    canRemoveStop,
    commitStopPosition,
    handleAddStop,
    handleCloneStop,
    handleDeleteStop,
    rowIds,
  } = useGradientStopRows({
    addStop,
    removeStop,
    stops,
    updateStops,
  });

  const handleStopPositionChange = (index: number, position: number) => {
    updateStop(index, { position });
  };

  const colorActionGroups: readonly ControlPopoverGroup[] = randomizeStopColors
    ? [
        {
          id: 'colors',
          items: [
            {
              id: 'randomize-colors',
              type: 'button',
              icon: <Shuffle size={14} strokeWidth={2.2} />,
              label: 'Randomize colors',
              onSelect: randomizeStopColors,
            },
          ],
        },
      ]
    : [];

  return (
    <div className="gradient-editor">
      <div className="gradient-editor-header">
        <span>{title}</span>
        <div className="gradient-editor-actions">
          <Button
            disabled={!canAddStop}
            onClick={handleAddStop}
          >
            Add
          </Button>
          <PopoverButton
            icon={(
              <EllipsisVertical
                aria-hidden="true"
                size={15}
                strokeWidth={2.25}
              />
            )}
            label={`${gradientAriaLabel ?? title} actions`}
            popoverClassName="gradient-editor-actions-popover"
            popoverLabel={`${gradientAriaLabel ?? title} actions`}
          >
            {({ closePopover }) => (
              <div className="gradient-editor-action-menu">
                {randomizeStopColors && (
                  <ControlPopover
                    groups={colorActionGroups}
                    onRequestClose={() => closePopover()}
                  />
                )}

                <PopoverSection label="Distribution">
                  <PopoverControlCluster
                    ariaLabel={`${gradientAriaLabel ?? title} distribution`}
                  >
                    {GRADIENT_TIMING_PRESETS.map((preset) => (
                      <Button
                        key={preset.id}
                        onClick={() => {
                          closePopover();
                          applyTimingPreset(preset.id);
                        }}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </PopoverControlCluster>
                </PopoverSection>
              </div>
            )}
          </PopoverButton>
        </div>
        <GradientPreview stops={stops} />
      </div>

      <div className="gradient-stop-list">
        <AnimatePresence initial={false} mode="popLayout">
          {stops.map((stop, index) => (
            <motion.div
              className="gradient-stop-row"
              key={rowIds[index]}
              layout="position"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={transition}
            >
              <ColorPicker
                aria-label={gradientAriaLabel
                  ? `${gradientAriaLabel} stop ${index + 1} color`
                  : `${title} ${index + 1} color`}
                value={stop.color}
                onChange={(color) => updateStop(index, { color })}
              />
              <Slider
                aria-label={gradientAriaLabel
                  ? `${gradientAriaLabel} stop ${index + 1} position`
                  : `${title} ${index + 1} position`}
                max={100}
                min={0}
                value={stop.position}
                onChange={(event) =>
                  handleStopPositionChange(
                    index,
                    Number(event.currentTarget.value),
                  )
                }
                onKeyUp={(event) => {
                  if (isSliderPositionKey(event)) {
                    commitStopPosition(
                      index,
                      Number(event.currentTarget.value),
                    );
                  }
                }}
                onPointerCancel={(event) => commitStopPosition(
                  index,
                  Number(event.currentTarget.value),
                )}
                onPointerUp={(event) => commitStopPosition(
                  index,
                  Number(event.currentTarget.value),
                )}
              />
              <output className="gradient-stop-value">{stop.position}%</output>
              <PopoverButton
                className="gradient-stop-actions"
                icon={(
                  <EllipsisVertical
                    aria-hidden="true"
                    size={15}
                    strokeWidth={2.25}
                  />
                )}
                label={`${gradientAriaLabel ?? title} stop ${index + 1} actions`}
                popoverClassName="gradient-stop-actions-popover"
                popoverLabel={`${gradientAriaLabel ?? title} stop ${index + 1} actions`}
              >
                {({ closePopover }) => (
                  <ControlPopover
                    groups={[
                      {
                        id: 'gradient-stop-actions',
                        items: [
                          {
                            id: 'clone',
                            type: 'button',
                            icon: <CopyPlus size={14} strokeWidth={2.2} />,
                            label: 'Clone',
                            disabled: !canAddStop,
                            closeOnSelect: false,
                            onSelect: () => {
                              closePopover();
                              handleCloneStop(index);
                            },
                          },
                          {
                            id: 'delete',
                            type: 'button',
                            icon: <Trash2 size={14} strokeWidth={2.2} />,
                            label: 'Delete',
                            disabled: !canRemoveStop,
                            closeOnSelect: false,
                            onSelect: () => {
                              closePopover({ restoreFocus: false });
                              handleDeleteStop(index);
                            },
                          },
                        ],
                      },
                    ]}
                  />
                )}
              </PopoverButton>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export type GradientPreviewProps = {
  stops: ReadonlyArray<{ color: string; position: number }>;
};

export function GradientPreview({ stops }: GradientPreviewProps) {
  return (
    <div className="gradient-preview">
      <span
        aria-hidden="true"
        className="gradient-preview-strip"
        style={{ background: createGradientPreview(stops) }}
      />
    </div>
  );
}

function createGradientPreview(
  stops: ReadonlyArray<{ color: string; position: number }>,
) {
  const gradientStops = sortGradientStopsByPosition(stops)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}

function isSliderPositionKey(event: KeyboardEvent<HTMLInputElement>) {
  return event.key === 'ArrowLeft'
    || event.key === 'ArrowRight'
    || event.key === 'ArrowDown'
    || event.key === 'ArrowUp'
    || event.key === 'Home'
    || event.key === 'End'
    || event.key === 'PageDown'
    || event.key === 'PageUp';
}
