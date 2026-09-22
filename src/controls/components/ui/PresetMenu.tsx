import { Library } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { FloatingTooltip } from './FloatingTooltip';
import {
  PopoverButton,
  type PopoverButtonRenderProps,
} from './PopoverButton';
import { ToolbarPopoverButton } from './ToolbarPopoverButton';
import './PresetMenu.css';

const ITEM_TOOLTIP_DELAY_MS = 350;

type PresetMenuItem = {
  id: string;
  name: string;
};

export type PresetMenuProps<TPreset extends PresetMenuItem> = {
  ariaLabel: string;
  getItemAriaLabel?: (preset: TPreset) => string;
  leadingContent?: ReactNode;
  onSelect: (preset: TPreset) => void;
  popoverClassName?: string;
  presets: readonly TPreset[];
  renderItem?: (preset: TPreset) => ReactNode;
  renderTooltip?: (preset: TPreset) => ReactNode;
};

export type ToolbarPresetMenuProps<TPreset extends PresetMenuItem> =
  PresetMenuProps<TPreset> & { size?: number | string };

export function PresetMenu<TPreset extends PresetMenuItem>(
  props: PresetMenuProps<TPreset>,
) {
  return <PresetMenuSurface {...props} presentation="button" />;
}

export function ToolbarPresetMenu<TPreset extends PresetMenuItem>(
  props: ToolbarPresetMenuProps<TPreset>,
) {
  return <PresetMenuSurface {...props} presentation="toolbar" />;
}

function PresetMenuSurface<TPreset extends PresetMenuItem>({
  ariaLabel,
  getItemAriaLabel,
  leadingContent,
  onSelect,
  popoverClassName: customPopoverClassName,
  presets,
  renderItem,
  renderTooltip,
  size,
  presentation,
}: ToolbarPresetMenuProps<TPreset> & {
  presentation: 'button' | 'toolbar';
}) {
  const popoverClassName = [
    'preset-menu',
    leadingContent ? 'has-leading-content' : '',
    customPopoverClassName,
  ].filter(Boolean).join(' ');
  const popoverRole = leadingContent ? 'dialog' : 'menu';
  const renderContent = ({ closePopover }: PopoverButtonRenderProps) => (
    <PresetMenuContent
      leadingContent={leadingContent}
      menuItems={popoverRole === 'menu'}
      presets={presets}
      getItemAriaLabel={getItemAriaLabel}
      renderItem={renderItem}
      renderTooltip={renderTooltip}
      onSelect={(preset, event) => {
        onSelect(preset);
        closePopover({
          restoreFocus: presentation === 'button' || event.detail === 0,
        });
      }}
    />
  );

  if (presentation === 'toolbar') {
    return (
      <ToolbarPopoverButton
        icon={Library}
        label={ariaLabel}
        popoverClassName={popoverClassName}
        popoverLabel={ariaLabel}
        popoverRole={popoverRole}
        size={size}
      >
        {renderContent}
      </ToolbarPopoverButton>
    );
  }

  return (
    <PopoverButton
      className="preset-menu-trigger"
      icon={<Library aria-hidden="true" size={15} strokeWidth={2.25} />}
      label={ariaLabel}
      popoverClassName={popoverClassName}
      popoverLabel={ariaLabel}
      popoverRole={popoverRole}
    >
      {renderContent}
    </PopoverButton>
  );
}

export function PresetMenuContent<TPreset extends PresetMenuItem>({
  getItemAriaLabel,
  leadingContent,
  menuItems,
  onSelect,
  presets,
  renderItem,
  renderTooltip,
}: {
  getItemAriaLabel?: (preset: TPreset) => string;
  leadingContent?: ReactNode;
  menuItems: boolean;
  onSelect: (preset: TPreset, event: MouseEvent<HTMLButtonElement>) => void;
  presets: readonly TPreset[];
  renderItem?: (preset: TPreset) => ReactNode;
  renderTooltip?: (preset: TPreset) => ReactNode;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuItems) {
      return;
    }

    const menu = listRef.current?.closest('[role="menu"]');

    if (document.activeElement === menu) {
      listRef.current
        ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
        ?.focus();
    }
  }, [menuItems]);

  return (
    <>
      {leadingContent && (
        <div className="preset-menu-leading">{leadingContent}</div>
      )}
      <div
        ref={listRef}
        className="preset-menu-list"
        onKeyDown={menuItems ? handleMenuKeyDown : undefined}
      >
        {presets.map((preset) => (
          <PresetMenuItemButton
            key={preset.id}
            ariaLabel={getItemAriaLabel?.(preset) ?? preset.name}
            menuItem={menuItems}
            tooltip={renderTooltip?.(preset)}
            onSelect={(event) => onSelect(preset, event)}
          >
            {renderItem?.(preset) ?? preset.name}
          </PresetMenuItemButton>
        ))}
      </div>
    </>
  );
}

function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (
    event.key !== 'ArrowDown'
    && event.key !== 'ArrowUp'
    && event.key !== 'Home'
    && event.key !== 'End'
  ) {
    return;
  }

  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[role="menuitem"]:not(:disabled)',
    ),
  );

  if (items.length === 0) {
    return;
  }

  event.preventDefault();

  if (event.key === 'Home') {
    items[0].focus();
    return;
  }

  if (event.key === 'End') {
    items.at(-1)?.focus();
    return;
  }

  const currentIndex = items.indexOf(
    document.activeElement as HTMLButtonElement,
  );
  const direction = event.key === 'ArrowDown' ? 1 : -1;
  let nextIndex: number;

  if (currentIndex < 0) {
    nextIndex = direction > 0 ? 0 : items.length - 1;
  } else {
    nextIndex = (currentIndex + direction + items.length) % items.length;
  }

  items[nextIndex].focus();
}

function PresetMenuItemButton({
  ariaLabel,
  children,
  menuItem,
  onSelect,
  tooltip,
}: {
  ariaLabel: string;
  children: ReactNode;
  menuItem: boolean;
  onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
  tooltip?: ReactNode;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const hasTooltip = tooltip !== undefined && tooltip !== null;
  const hideTooltip = () => setIsTooltipVisible(false);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        className="preset-menu-item"
        role={menuItem ? 'menuitem' : undefined}
        onBlur={hideTooltip}
        onClick={(event) => {
          hideTooltip();
          onSelect(event);
        }}
        onFocus={() => hasTooltip && setIsTooltipVisible(true)}
        onPointerEnter={() => hasTooltip && setIsTooltipVisible(true)}
        onPointerLeave={hideTooltip}
      >
        {children}
      </button>
      {hasTooltip && (
        <FloatingTooltip
          anchorRef={buttonRef}
          delay={ITEM_TOOLTIP_DELAY_MS}
          label={tooltip}
          visible={isTooltipVisible}
        />
      )}
    </>
  );
}
