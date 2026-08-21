import {
  FlipHorizontal2,
  FlipVertical2,
  RefreshCcw,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  DEFAULT_PATTERN_TRANSFORM,
  type PatternTransform,
  type PatternTransformOperation,
} from '../../../../simulation/patterns/fixedPattern';
import {
  ButtonGroup,
  ButtonGroupButton,
} from '../../ui/ButtonGroup';
import {
  InlineActionButton,
  InlineActionGroup,
} from '../../ui/InlineActionGroup';

const TRANSFORM_ACTIONS: readonly {
  compactLabel?: string;
  icon: typeof RotateCw;
  label: string;
  operation: PatternTransformOperation;
}[] = [
  {
    compactLabel: '−90°',
    icon: RotateCcw,
    label: 'Rotate counterclockwise',
    operation: 'rotate-counterclockwise',
  },
  {
    compactLabel: '+90°',
    icon: RotateCw,
    label: 'Rotate clockwise',
    operation: 'rotate-clockwise',
  },
  {
    compactLabel: 'Flip H',
    icon: FlipHorizontal2,
    label: 'Flip horizontally',
    operation: 'flip-horizontal',
  },
  {
    compactLabel: 'Flip V',
    icon: FlipVertical2,
    label: 'Flip vertically',
    operation: 'flip-vertical',
  },
  {
    icon: RefreshCcw,
    label: 'Reset transform',
    operation: 'reset',
  },
];

export function PatternTransformControls({
  ariaLabel = 'Pattern transform controls',
  className,
  compact = false,
  transform,
  onTransform,
}: {
  ariaLabel?: string;
  className?: string;
  compact?: boolean;
  transform: PatternTransform;
  onTransform: (operation: PatternTransformOperation) => void;
}) {
  if (compact) {
    return (
      <InlineActionGroup
        ariaLabel={ariaLabel}
        className={className}
        compact
        separator="·"
      >
        {TRANSFORM_ACTIONS.map(({ compactLabel, label, operation }) => (
          compactLabel && (
            <InlineActionButton
              key={operation}
              aria-label={label}
              title={label}
              onClick={() => onTransform(operation)}
            >
              {compactLabel}
            </InlineActionButton>
          )
        ))}
      </InlineActionGroup>
    );
  }

  const isDefault =
    transform.rotation === DEFAULT_PATTERN_TRANSFORM.rotation
    && transform.reflected === DEFAULT_PATTERN_TRANSFORM.reflected;

  return (
    <ButtonGroup
      ariaLabel={ariaLabel}
      className={className}
      sizing="content"
    >
      {TRANSFORM_ACTIONS.map(({ icon: Icon, label, operation }) => (
        <ButtonGroupButton
          key={operation}
          aria-label={label}
          disabled={operation === 'reset' && isDefault}
          icon={<Icon aria-hidden="true" />}
          title={label}
          onClick={() => onTransform(operation)}
        />
      ))}
    </ButtonGroup>
  );
}
