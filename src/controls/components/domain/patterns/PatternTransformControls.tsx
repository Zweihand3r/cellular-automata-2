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

const TRANSFORM_ACTIONS: readonly {
  icon: typeof RotateCw;
  label: string;
  operation: PatternTransformOperation;
}[] = [
  {
    icon: RotateCcw,
    label: 'Rotate counterclockwise',
    operation: 'rotate-counterclockwise',
  },
  {
    icon: RotateCw,
    label: 'Rotate clockwise',
    operation: 'rotate-clockwise',
  },
  {
    icon: FlipHorizontal2,
    label: 'Flip horizontally',
    operation: 'flip-horizontal',
  },
  {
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
  transform,
  onTransform,
}: {
  ariaLabel?: string;
  className?: string;
  transform: PatternTransform;
  onTransform: (operation: PatternTransformOperation) => void;
}) {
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
