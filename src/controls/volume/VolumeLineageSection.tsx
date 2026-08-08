import { Blend, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  hasMultipleLineages,
  MAX_LINEAGES,
} from '../../constants/lineages';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  getPerceivedBrightness,
  parseHexColor,
} from '../../utilities/colorUtils';
import { Button } from '../components/ui/Button';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../components/ui/ButtonGroup';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ToolbarLineageMenu } from '../components/domain/lineage/ToolbarLineageMenu';
import { ControlRow } from '../components/layout/ControlRow';
import { Slider } from '../components/ui/Slider';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import { Toggle } from '../components/ui/Toggle';
import { LineageIdentityPicker } from '../sections/lineage/LineageIdentityPicker';
import './VolumeLineageSection.css';

export function VolumeLineageSection() {
  const lineageColorEnabled = useVolumeInstrumentStore(
    (state) => state.lineageColorEnabled,
  );
  const lineageMixAmount = useVolumeInstrumentStore(
    (state) => state.lineageMixAmount,
  );
  const lineages = useVolumeInstrumentStore((state) => state.lineages);
  const seedLineageStampMode = useVolumeInstrumentStore(
    (state) => state.seedLineageStampMode,
  );
  const selectedLineageId = useVolumeInstrumentStore(
    (state) => state.selectedLineageId,
  );
  const createLineage = useVolumeInstrumentStore(
    (state) => state.createLineage,
  );
  const deleteLineage = useVolumeInstrumentStore(
    (state) => state.deleteLineage,
  );
  const selectLineage = useVolumeInstrumentStore(
    (state) => state.selectLineage,
  );
  const setLineageColorEnabled = useVolumeInstrumentStore(
    (state) => state.setLineageColorEnabled,
  );
  const setLineageIdentityColor = useVolumeInstrumentStore(
    (state) => state.setLineageIdentityColor,
  );
  const setLineageMixAmount = useVolumeInstrumentStore(
    (state) => state.setLineageMixAmount,
  );
  const setSeedLineageStampMode = useVolumeInstrumentStore(
    (state) => state.setSeedLineageStampMode,
  );
  const lineageFeaturesAvailable = hasMultipleLineages(lineages);
  const selectedLineage =
    lineages.find((lineage) => lineage.id === selectedLineageId) ??
    lineages[0];
  const canCreateLineage = lineages.length < MAX_LINEAGES;
  const canDeleteLineage = selectedLineageId !== 0 &&
    Boolean(selectedLineage);

  return (
    <CollapsibleSection
      controls={lineageFeaturesAvailable
        ? [
            {
              id: 'selected-volume-lineage',
              visibility: 'collapsed',
              content: (
                <ToolbarLineageMenu
                  lineages={lineages}
                  selectedLineageId={selectedLineageId}
                  onSelect={selectLineage}
                />
              ),
            },
            {
              id: 'volume-lineage-tint-strength',
              visibility: 'collapsed',
              content: (
                <ToolbarSliderPopover
                  ariaValueText={`${Math.round(lineageMixAmount * 100)}% tint`}
                  disabled={!lineageColorEnabled}
                  icon={Blend}
                  label={`Adjust volume lineage tint strength, ${Math.round(lineageMixAmount * 100)}%`}
                  max={1}
                  min={0}
                  output={`${Math.round(lineageMixAmount * 100)}%`}
                  popoverLabel="Tint strength"
                  step={0.01}
                  value={lineageMixAmount}
                  onChange={setLineageMixAmount}
                />
              ),
            },
            {
              icon: EyeOff,
              label: 'Show volume lineage colors',
              onToggle: () => setLineageColorEnabled(
                !lineageColorEnabled,
              ),
              pressed: lineageColorEnabled,
              pressedIcon: Eye,
              pressedLabel: 'Hide volume lineage colors',
            },
          ]
        : undefined}
      className="volume-lineages-section"
      sectionId="volume-lineages"
      title={lineageFeaturesAvailable ? 'Lineages' : 'Enable Lineages'}
      titleAction={lineageFeaturesAvailable
        ? undefined
        : {
            icon: Plus,
            label: 'Enable volume lineages',
            onClick: createLineage,
          }}
    >
      <div
        aria-label="Select volume lineage"
        className="volume-lineage-button-list"
        role="group"
      >
        {lineages.map((lineage) => (
          <Toggle
            key={lineage.id}
            aria-label={`Select ${lineage.label}`}
            className="volume-lineage-toggle"
            pressed={lineage.id === selectedLineageId}
            style={{
              '--volume-lineage-color': lineage.color,
              '--volume-lineage-text-color':
                getReadableTextColor(lineage.color),
            } as CSSProperties}
            title={lineage.label}
            onToggle={() => selectLineage(lineage.id)}
          >
            L{lineage.id + 1}
          </Toggle>
        ))}
        {canCreateLineage && (
          <Button
            aria-label="Create volume lineage"
            className="volume-lineage-add-button"
            icon={<Plus size={17} strokeWidth={2.4} />}
            onClick={createLineage}
          />
        )}
      </div>

      <div className="volume-lineage-detail-row">
        <span>{selectedLineage?.label ?? 'Lineage 1'}</span>
        {selectedLineage && lineageFeaturesAvailable && (
          <LineageIdentityPicker
            aria-label={`Choose identity color for ${selectedLineage.label}`}
            value={selectedLineage.color}
            onSelect={(color) => setLineageIdentityColor(
              selectedLineage.id,
              color,
            )}
          />
        )}
        <Button
          aria-label="Delete volume lineage"
          className="volume-lineage-delete-button"
          disabled={!canDeleteLineage}
          icon={<Trash2 size={16} strokeWidth={2.25} />}
          onClick={() => deleteLineage(selectedLineageId)}
        />
      </div>

      <fieldset
        aria-label="Volume seed lineage assignment"
        className="volume-lineage-controls"
        disabled={!lineageFeaturesAvailable}
      >
        <div className="volume-lineage-stamp-control">
          <span>Seed Lineages</span>
          <ButtonGroup
            ariaLabel="Volume seed lineage options"
            sizing="content"
          >
            <ButtonGroupToggle
              pressed={seedLineageStampMode === 'all'}
              onToggle={() => setSeedLineageStampMode('all')}
            >
              All
            </ButtonGroupToggle>
            <ButtonGroupToggle
              pressed={seedLineageStampMode === 'selected'}
              onToggle={() => setSeedLineageStampMode('selected')}
            >
              Selected
            </ButtonGroupToggle>
          </ButtonGroup>
        </div>
      </fieldset>

      <fieldset
        aria-label="Volume lineage appearance"
        className="volume-lineage-controls"
        disabled={!lineageColorEnabled}
      >
        <ControlRow>
          <span>Tint strength</span>
          <Slider
            aria-label="Volume lineage tint strength"
            max="1"
            min="0"
            step="0.01"
            value={lineageMixAmount}
            onChange={(event) => setLineageMixAmount(
              Number(event.currentTarget.value),
            )}
          />
          <output>{Math.round(lineageMixAmount * 100)}%</output>
        </ControlRow>
      </fieldset>
    </CollapsibleSection>
  );
}

function getReadableTextColor(hexColor: string) {
  const luminance = getPerceivedBrightness(parseHexColor(hexColor));

  return luminance > 150 ? '#06080a' : '#ffffff';
}
