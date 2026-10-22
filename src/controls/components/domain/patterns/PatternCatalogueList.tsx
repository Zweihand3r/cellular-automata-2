import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Info, Star } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import type {
  PatternCatalogueDefinition,
  PatternId,
} from '../../../../constants/patterns/patternDefinitions';
import {
  applyPatternTransformOperation,
  DEFAULT_PATTERN_TRANSFORM,
  getTransformedSourcePattern,
  getFixedPatternFootprint,
  type FixedPatternSelection,
  type PatternTransform,
  type PatternTransformOperation,
} from '../../../../simulation/patterns/fixedPattern';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { PatternDefinitionDetails } from './PatternDefinitionDetails';
import { PatternPreview, PatternPreviewStatus } from './PatternPreview';
import { formatPatternSummary } from './patternPresentation';
import type { PatternCatalogueRole } from './patternCatalogueRoles';
import { useDecodedPattern } from './useDecodedPattern';
import './PatternCatalogueList.css';

const itemTransition = {
  duration: 0.22,
  ease: 'easeOut' as const,
};

function previewFollowsSelection(role: PatternCatalogueRole) {
  return role === 'seed'
    || role === 'brush'
    || role === 'brush-designer';
}

export function PatternCatalogueList({
  definitions,
  onPatternApply,
  onPatternBrush,
  onPatternOpenSeedDesigner,
  onPatternSeed,
  onPatternSelect,
  onPatternTransform,
  role,
  selectedPatternId,
}: {
  definitions: readonly PatternCatalogueDefinition[];
  onPatternApply?: (selection: FixedPatternSelection) => void;
  onPatternBrush?: (selection: FixedPatternSelection) => void;
  onPatternOpenSeedDesigner?: (selection: FixedPatternSelection) => void;
  onPatternSeed?: (selection: FixedPatternSelection) => void;
  onPatternSelect?: (patternId: PatternId) => void;
  onPatternTransform?: (selection: FixedPatternSelection) => void;
  role: PatternCatalogueRole;
  selectedPatternId?: PatternId | null;
}) {
  const [expandedId, setExpandedId] = useState<PatternId | null>(null);
  const [internalSelectedId, setInternalSelectedId] = useState<PatternId | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasAutoScrolledRef = useRef(false);
  const favoritePatternIds = usePatternCatalogueStore(
    (state) => state.favoritePatternIds,
  );
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion ? { duration: 0 } : itemTransition;
  const selectedId = selectedPatternId === undefined
    ? internalSelectedId
    : selectedPatternId;

  useLayoutEffect(() => {
    if (role === 'browse' || hasAutoScrolledRef.current || !selectedPatternId) {
      return;
    }

    const selectedItem = listRef.current?.querySelector<HTMLElement>(
      '.pattern-catalogue-item.is-selected',
    );

    if (!selectedItem) {
      return;
    }

    selectedItem.scrollIntoView({
      behavior: 'auto',
      block: 'center',
      inline: 'nearest',
    });
    hasAutoScrolledRef.current = true;
  }, [definitions, role, selectedPatternId]);

  const handleItemSelect = (patternId: PatternId) => {
    onPatternSelect?.(patternId);

    if (selectedPatternId === undefined) {
      setInternalSelectedId(patternId);
    }

    if (role === 'browse') {
      setExpandedId((currentId) => (
        currentId === patternId ? null : patternId
      ));
    } else if (previewFollowsSelection(role)) {
      setExpandedId((currentId) => (
        currentId === patternId ? currentId : null
      ));
    }
  };

  const handleExpansionToggle = (patternId: PatternId) => {
    setExpandedId((currentId) => (
      currentId === patternId ? null : patternId
    ));
  };

  return (
    <motion.div
      ref={listRef}
      aria-label="Pattern catalogue"
      className="pattern-catalogue-list"
      layout
      role="group"
      transition={transition}
    >
      {definitions.map((definition) => (
        <PatternCatalogueItem
          key={definition.id}
          definition={definition}
          expanded={definition.id === expandedId}
          favorite={favoritePatternIds.includes(definition.id)}
          selected={definition.id === selectedId}
          role={role}
          transition={transition}
          onApply={onPatternApply}
          onBrush={onPatternBrush}
          onClick={() => handleItemSelect(definition.id)}
          onOpenSeedDesigner={onPatternOpenSeedDesigner}
          onSeed={onPatternSeed}
          onToggleExpansion={() => handleExpansionToggle(definition.id)}
          onTransform={onPatternTransform}
        />
      ))}
      {definitions.length === 0 && (
        <p className="pattern-catalogue-empty">
          No patterns match the current search and filters.
        </p>
      )}
    </motion.div>
  );
}

function PatternCatalogueItem({
  definition,
  expanded,
  favorite,
  onApply,
  onBrush,
  onClick,
  onOpenSeedDesigner,
  onSeed,
  onToggleExpansion,
  onTransform,
  role,
  selected,
  transition,
}: {
  definition: PatternCatalogueDefinition;
  expanded: boolean;
  favorite: boolean;
  onApply?: (selection: FixedPatternSelection) => void;
  onBrush?: (selection: FixedPatternSelection) => void;
  onClick: () => void;
  onOpenSeedDesigner?: (selection: FixedPatternSelection) => void;
  onSeed?: (selection: FixedPatternSelection) => void;
  onToggleExpansion: () => void;
  onTransform?: (selection: FixedPatternSelection) => void;
  role: PatternCatalogueRole;
  selected: boolean;
  transition: { duration: number; ease?: 'easeOut' };
}) {
  const summary = formatPatternSummary(definition);
  const contentId = `pattern-content-${definition.id}`;
  const previewId = `pattern-preview-${definition.id}`;
  const informationId = `pattern-information-${definition.id}`;
  const hasSelectionPreview = previewFollowsSelection(role);
  const hasHeaderInformation = role !== 'browse' && !hasSelectionPreview;
  const previewVisible = hasSelectionPreview ? selected : expanded;
  const informationVisible = expanded;
  const contentVisible = previewVisible || informationVisible;

  return (
    <motion.article
      className={[
        'pattern-catalogue-item',
        selected ? 'is-selected' : '',
        contentVisible ? 'is-expanded' : '',
        hasHeaderInformation ? 'has-header-information' : '',
        `is-${role}`,
      ].filter(Boolean).join(' ')}
      layout="position"
      transition={transition}
    >
      <div className="pattern-catalogue-item-header">
        <button
          type="button"
          {...(role === 'browse'
            ? {
                'aria-controls': contentId,
                'aria-expanded': contentVisible,
              }
            : {
                'aria-pressed': selected,
                ...(hasSelectionPreview
                  ? {
                      'aria-controls': previewId,
                      'aria-expanded': previewVisible,
                    }
                  : {}),
              })}
          className="pattern-catalogue-item-select"
          onClick={onClick}
        >
          <span className="pattern-catalogue-item-title">
            <span>{definition.name}</span>
            {favorite && (
              <Star
                aria-label="Favorite pattern"
                className="pattern-catalogue-item-favorite"
                fill="currentColor"
                role="img"
                size={11}
                strokeWidth={2.2}
              />
            )}
          </span>
          <span className="pattern-catalogue-item-summary">
            {summary}
          </span>
        </button>
        {hasHeaderInformation && (
          <button
            type="button"
            aria-controls={informationId}
            aria-expanded={informationVisible}
            aria-label={`${informationVisible ? 'Hide' : 'Show'} information for ${
              definition.name
            }`}
            className={[
              'pattern-catalogue-item-info',
              informationVisible ? 'is-active' : '',
            ].filter(Boolean).join(' ')}
            title={`${informationVisible ? 'Hide' : 'Show'} information`}
            onClick={onToggleExpansion}
          >
            <Info aria-hidden="true" size={14} strokeWidth={2.2} />
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {contentVisible && (
          <motion.div
            key="content"
            id={contentId}
            className="pattern-catalogue-item-reveal"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={transition}
          >
            <PatternExpandedContent
              definition={definition}
              informationId={informationId}
              informationVisible={informationVisible}
              onToggleInformation={onToggleExpansion}
              previewId={previewId}
              previewVisible={previewVisible}
              role={role}
              onApply={onApply}
              onBrush={onBrush}
              onOpenSeedDesigner={onOpenSeedDesigner}
              onSeed={onSeed}
              onTransform={onTransform}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function PatternExpandedContent({
  definition,
  informationId,
  informationVisible,
  onApply,
  onBrush,
  onOpenSeedDesigner,
  onSeed,
  onToggleInformation,
  onTransform,
  previewId,
  previewVisible,
  role,
}: {
  definition: PatternCatalogueDefinition;
  informationId: string;
  informationVisible: boolean;
  onApply?: (selection: FixedPatternSelection) => void;
  onBrush?: (selection: FixedPatternSelection) => void;
  onOpenSeedDesigner?: (selection: FixedPatternSelection) => void;
  onSeed?: (selection: FixedPatternSelection) => void;
  onToggleInformation: () => void;
  onTransform?: (selection: FixedPatternSelection) => void;
  previewId: string;
  previewVisible: boolean;
  role: PatternCatalogueRole;
}) {
  const fixedSeedPattern = useInstrumentStore((state) => state.fixedSeedPattern);
  const fixedBrushPattern = useInstrumentStore((state) => state.fixedBrushPattern);
  const fixedPattern = role === 'brush' || role === 'brush-designer'
    ? fixedBrushPattern
    : fixedSeedPattern;
  const [localTransform, setLocalTransform] = useState<PatternTransform>(() => (
    definition.id === fixedPattern.patternId
      ? fixedPattern.transform
      : DEFAULT_PATTERN_TRANSFORM
  ));
  const usesInstrumentTransform = (
    role === 'seed'
    || role === 'seed-designer'
    || role === 'brush'
    || role === 'brush-designer'
  ) && definition.id === fixedPattern.patternId;
  const transform = usesInstrumentTransform
    ? fixedPattern.transform
    : localTransform;
  const selection = {
    patternId: definition.id,
    transform,
  } satisfies FixedPatternSelection;
  const { decoded, error, retry } = useDecodedPattern(
    definition,
    previewVisible,
  );
  const transformedPattern = decoded
    ? getTransformedSourcePattern(selection)
    : null;
  const footprint = getFixedPatternFootprint(selection);
  const secondaryAction = previewFollowsSelection(role)
    ? {
        ariaControls: informationId,
        expanded: informationVisible,
        icon: <Info aria-hidden="true" size={14} strokeWidth={2.2} />,
        label: `${informationVisible ? 'Hide' : 'Show'} information for ${
          definition.name
        }`,
        onClick: onToggleInformation,
      }
    : undefined;
  const handleTransform = (operation: PatternTransformOperation) => {
    const nextTransform = applyPatternTransformOperation(transform, operation);
    const nextSelection = {
      patternId: definition.id,
      transform: nextTransform,
    } satisfies FixedPatternSelection;

    setLocalTransform(nextTransform);
    onTransform?.(nextSelection);
  };

  return (
    <div className={[
      'pattern-catalogue-item-content',
      previewVisible ? 'has-preview' : '',
    ].filter(Boolean).join(' ')}>
      {previewVisible && (
        <div id={previewId} className="pattern-catalogue-item-preview">
          {transformedPattern ? (
            <PatternPreview
              definition={definition}
              mode={role === 'brush' || role === 'brush-designer'
                ? 'coverage'
                : 'states'}
              pattern={transformedPattern}
              secondaryAction={secondaryAction}
              transform={transform}
              onTransform={handleTransform}
            />
          ) : (
            <PatternPreviewStatus
              error={error}
              onRetry={retry}
              secondaryAction={secondaryAction}
            />
          )}
        </div>
      )}
      {informationVisible && (
        <div id={informationId} className="pattern-catalogue-item-information">
          <PatternDefinitionDetails
            definition={definition}
            onApply={() => onApply?.(selection)}
            onBrush={onBrush ? () => onBrush(selection) : undefined}
            onOpenSeedDesigner={() => onOpenSeedDesigner?.(selection)}
            onSeed={() => onSeed?.(selection)}
            payloadAvailable={decoded !== null}
            patternHeight={footprint.height}
            patternWidth={footprint.width}
            role={role}
          />
        </div>
      )}
    </div>
  );
}
