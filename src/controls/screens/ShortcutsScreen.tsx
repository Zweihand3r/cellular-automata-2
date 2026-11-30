import { Search } from 'lucide-react';
import { useState } from 'react';
import {
  INSTRUMENT_SHORTCUTS,
  SHORTCUT_GROUPS,
  SHORTCUT_VIEWS,
  type ShortcutDigitBank,
  type ShortcutEntry,
  type ShortcutView,
} from '../../app/shortcuts/instrumentKeymap';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useInstrumentViewMode } from '../../state/useInstrumentViewMode';
import {
  ControlReferenceGrid,
  ControlReferenceGroup,
  ControlReferenceList,
  ControlReferenceRow,
  type ControlReferenceGridColumn,
  type ControlReferenceGridRow,
} from '../components/domain/reference/ControlReference';
import { getControlDisplayLabel } from '../components/domain/reference/controlReferenceModel';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { ButtonGroup, ButtonGroupToggle } from '../components/ui/ButtonGroup';
import { matchesSelectSearch } from '../components/ui/select/selectOptionModel';
import { TextInput } from '../components/ui/TextInput';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './ShortcutsScreen.css';

type ShortcutsScreenProps = {
  onBack: () => void;
};

const DIGITS = [1, 2, 3, 4, 5];
const DIGIT_BANKS: readonly (ControlReferenceGridColumn & { id: ShortcutDigitBank })[] = [
  { id: 'plain', caption: 'Composition' },
  { id: 'shift', caption: 'Neighbourhood', modifier: 'Shift' },
  { id: 'alt', caption: 'Brush', modifier: 'Alt' },
];
const TOOL_LABELS = {
  none: 'Hand',
  brush: 'Brush',
  selection: 'Selection',
} as const;

/** One screen for every view, generated from the keymap in a fixed group order. */
export function ShortcutsScreen({ onBack }: ShortcutsScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'controls',
  });
  const currentView = useInstrumentViewMode();
  const activeTool = useInstrumentStore((state) => state.activeCanvasTool);
  const [view, setView] = useState<ShortcutView>(currentView);
  const [query, setQuery] = useState('');
  const searching = query.trim() !== '';
  const entries = INSTRUMENT_SHORTCUTS.filter((entry) => (
    entry.views.includes(view)
    && (!searching || matchesSelectSearch(getSearchText(entry), query))
  ));

  return (
    <PanelScreen>
      <PanelScreenHeader title="Shortcuts" onBack={onBack} />

      <PanelScreenContent
        className="shortcuts-screen-content"
        inset
        ref={contentRef}
      >
        <div className="shortcuts-screen-filters">
          <ButtonGroup ariaLabel="Shortcut view" fullWidth>
            {SHORTCUT_VIEWS.map((option) => (
              <ButtonGroupToggle
                key={option.value}
                pressed={view === option.value}
                onToggle={() => setView(option.value)}
              >
                {option.label}
              </ButtonGroupToggle>
            ))}
          </ButtonGroup>
          <TextInput
            type="search"
            icon={<Search size={14} strokeWidth={2.4} />}
            placeholder="Search shortcuts"
            aria-label="Search shortcuts"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </div>

        {SHORTCUT_GROUPS.map((group) => {
          const groupEntries = entries.filter((entry) => entry.group === group.id);

          if (groupEntries.length === 0) {
            return null;
          }

          return (
            <ControlReferenceGroup
              key={group.id}
              title={group.title}
              aside={group.id === 'tools' && view === '2d' && currentView === '2d'
                ? `${TOOL_LABELS[activeTool]} active`
                : undefined}
              note={searching ? undefined : group.notes?.[view]}
            >
              {group.id === 'number-row' && !searching
                ? <DigitGrid entries={groupEntries} />
                : <ShortcutSections entries={groupEntries} />}
            </ControlReferenceGroup>
          );
        })}

        {entries.length === 0 && (
          <p className="shortcuts-screen-empty">No shortcuts match.</p>
        )}
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}

function ShortcutSections({ entries }: { entries: ShortcutEntry[] }) {
  const sections: { title?: string; entries: ShortcutEntry[] }[] = [];

  for (const entry of entries) {
    const last = sections[sections.length - 1];

    if (last && last.title === entry.section) {
      last.entries.push(entry);
    } else {
      sections.push({ title: entry.section, entries: [entry] });
    }
  }

  return sections.map((section, index) => (
    <ControlReferenceList key={section.title ?? `main-${index}`} title={section.title}>
      {section.entries.map((entry) => (
        <ControlReferenceRow
          key={entry.id}
          action={entry.label}
          control={entry.input}
          variant={entry.variant}
        />
      ))}
    </ControlReferenceList>
  ));
}

/** Digits as rows, sets as columns; sets this view lacks drop out. */
function DigitGrid({ entries }: { entries: ShortcutEntry[] }) {
  const columns = DIGIT_BANKS.filter(({ id }) => (
    entries.some((entry) => entry.digit?.bank === id)
  ));
  const rows: ControlReferenceGridRow[] = DIGITS.map((digit) => ({
    id: String(digit),
    keyLabel: String(digit),
    cells: columns.map(({ id }) => {
      const entry = entries.find((candidate) => (
        candidate.digit?.bank === id && candidate.digit.column === digit
      ));
      return entry?.digit ? { text: entry.digit.short, title: entry.label } : null;
    }),
  }));

  return <ControlReferenceGrid columns={columns} rows={rows} />;
}

function getSearchText(entry: ShortcutEntry) {
  return [
    entry.label,
    entry.section ?? '',
    getControlDisplayLabel(entry.input, ' '),
  ].join(' ');
}
