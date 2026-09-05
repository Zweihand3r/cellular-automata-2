import { Shuffle } from 'lucide-react';
import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { SelectOptionList } from '../../ui/select/SelectOptionList';
import {
  createSelectOptionModel,
  getEnabledOptionIndex,
  type SelectOption,
  type SelectOptionModel,
} from '../../ui/select/selectOptionModel';
import { PopoverButton } from '../../ui/PopoverButton';
import type { PopoverTriggerContentRenderProps } from '../../ui/PopoverTrigger';
import { ToolbarPopoverButton } from '../../ui/ToolbarPopoverButton';
import { Switch } from '../../ui/Switch';
import './VisualRandomizerButton.css';

type VisualRandomizerOption<TValue extends string> = {
  id: TValue;
  label: string;
};

export type VisualRandomizerButtonBaseProps<TValue extends string> = {
  layerName: 'Age' | 'Refractory' | 'Trails';
  options: readonly VisualRandomizerOption<TValue>[];
  selectedValue: TValue | 'any';
  useVisualColors: boolean;
  onRandomize: () => void;
  onSelect: (value: TValue | 'any') => void;
  onUseVisualColorsChange: (useVisualColors: boolean) => void;
};

export type VisualRandomizerButtonProps<TValue extends string> =
  VisualRandomizerButtonBaseProps<TValue>;

type VisualRandomizerControlProps<TValue extends string> =
  VisualRandomizerButtonBaseProps<TValue> & {
    presentation: 'button' | 'toolbar';
    size?: number | string;
  };

export function VisualRandomizerButton<TValue extends string>(
  props: VisualRandomizerButtonProps<TValue>,
) {
  return <VisualRandomizerControl {...props} presentation="button" />;
}

export function VisualRandomizerControl<TValue extends string>({
  layerName,
  options,
  presentation,
  selectedValue,
  size,
  useVisualColors,
  onRandomize,
  onUseVisualColorsChange,
  onSelect,
}: VisualRandomizerControlProps<TValue>) {
  const menuOptions = useMemo<readonly SelectOption<TValue | 'any'>[]>(() => [
    { value: 'any', label: 'Any' },
    ...options.map((option) => ({
      label: option.label,
      value: option.id,
    })),
  ], [options]);
  const menu = useMemo(
    () => createSelectOptionModel(menuOptions),
    [menuOptions],
  );
  const inputHints = [
    { input: 'lmb' as const, label: `Randomize ${layerName}` },
    { input: 'rmb' as const, label: 'Open randomizer options' },
  ];
  const renderPicker = ({
    closePopover,
  }: PopoverTriggerContentRenderProps) => (
    <div className="visual-randomizer-picker">
      <div className="visual-randomizer-picker-controls">
        <Switch
          checked={useVisualColors}
          label="Use visual style colors"
          onChange={onUseVisualColorsChange}
        />
      </div>
      <RandomizerStyleOptionList
        closePopover={closePopover}
        layerName={layerName}
        model={menu}
        value={selectedValue}
        onSelect={onSelect}
      />
    </div>
  );

  if (presentation === 'button') {
    return (
      <PopoverButton
        icon={<Shuffle aria-hidden="true" strokeWidth={2.25} />}
        inputHints={inputHints}
        label={`Randomize ${layerName} gradient`}
        popoverClassName="visual-randomizer-picker-popover"
        popoverLabel={`${layerName} randomizer options`}
        popoverTrigger="context-menu"
        onPrimaryAction={onRandomize}
      >
        {renderPicker}
      </PopoverButton>
    );
  }

  return (
    <ToolbarPopoverButton
      icon={Shuffle}
      inputHints={inputHints}
      label={`Randomize ${layerName} gradient`}
      popoverClassName="visual-randomizer-picker-popover"
      popoverLabel={`${layerName} randomizer options`}
      popoverTrigger="context-menu"
      size={size}
      onPrimaryAction={onRandomize}
    >
      {renderPicker}
    </ToolbarPopoverButton>
  );
}

function RandomizerStyleOptionList<TValue extends string>({
  closePopover,
  layerName,
  model,
  value,
  onSelect,
}: {
  closePopover: () => void;
  layerName: string;
  model: SelectOptionModel<TValue>;
  value: TValue;
  onSelect: (value: TValue) => void;
}) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = model.options.findIndex(
    (option) => option.value === value,
  );
  const [activeIndex, setActiveIndex] = useState(
    selectedIndex >= 0 ? selectedIndex : 0,
  );

  return (
    <SelectOptionList
      activeIndex={activeIndex}
      ariaLabel={`${layerName} randomizer style`}
      focusMode="roving"
      model={model}
      optionRefs={optionRefs}
      value={value}
      onActiveIndexChange={setActiveIndex}
      onOptionKeyDown={(event, index) => {
        handleOptionKeyDown(
          event,
          index,
          model.options,
          optionRefs,
          setActiveIndex,
          closePopover,
        );
      }}
      onSelect={(index) => {
        const option = model.options[index];

        if (!option || option.disabled) {
          return;
        }

        onSelect(option.value);
        closePopover();
      }}
    />
  );
}

function handleOptionKeyDown<TValue extends string>(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  options: readonly SelectOption<TValue>[],
  optionRefs: RefObject<Array<HTMLButtonElement | null>>,
  setActiveIndex: (index: number) => void,
  closePopover: () => void,
) {
  let nextIndex: number | undefined;

  if (event.key === 'ArrowDown') {
    nextIndex = getEnabledOptionIndex(options, index + 1, 1);
  } else if (event.key === 'ArrowUp') {
    nextIndex = getEnabledOptionIndex(options, index - 1, -1);
  } else if (event.key === 'Home') {
    nextIndex = getEnabledOptionIndex(options, 0, 1);
  } else if (event.key === 'End') {
    nextIndex = getEnabledOptionIndex(options, options.length - 1, -1);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closePopover();
    return;
  }

  if (nextIndex === undefined) {
    return;
  }

  event.preventDefault();
  setActiveIndex(nextIndex);
  optionRefs.current[nextIndex]?.focus();
}
