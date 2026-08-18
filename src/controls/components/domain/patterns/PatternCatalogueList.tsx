import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import {
  PATTERN_DEFINITIONS,
  type PatternCatalogueDefinition,
  type PatternId,
} from '../../../../constants/patterns/patternDefinitions';
import { getDecodedPattern } from '../../../../simulation/patterns/patternCatalog';
import { PatternDefinitionDetails } from './PatternDefinitionDetails';
import { PatternPreview } from './PatternPreview';
import { formatPatternSummary } from './patternPresentation';
import type { PatternCatalogueRole } from './patternCatalogueRoles';
import './PatternCatalogueList.css';

const itemTransition = {
  duration: 0.22,
  ease: 'easeOut' as const,
};

export function PatternCatalogueList({
  onPatternApply,
  onPatternSelect,
  query,
  role,
  selectedPatternId,
}: {
  onPatternApply?: (patternId: PatternId) => void;
  onPatternSelect?: (patternId: PatternId) => void;
  query?: string;
  role: PatternCatalogueRole;
  selectedPatternId?: PatternId | null;
}) {
  const [expandedId, setExpandedId] = useState<PatternId | null>(null);
  const [internalSelectedId, setInternalSelectedId] = useState<PatternId | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion ? { duration: 0 } : itemTransition;
  const selectedId = selectedPatternId === undefined
    ? internalSelectedId
    : selectedPatternId;
  const normalizedQuery = query?.trim().toLocaleLowerCase() ?? '';
  const definitions = normalizedQuery.length === 0
    ? PATTERN_DEFINITIONS
    : PATTERN_DEFINITIONS.filter((definition) => [
        definition.name,
        'credit' in definition ? definition.credit : undefined,
        formatPatternSummary(definition),
        definition.ruleKey,
      ].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery)));

  const handleItemClick = (patternId: PatternId) => {
    if (selectedId !== patternId) {
      onPatternSelect?.(patternId);
    }

    if (selectedPatternId === undefined) {
      setInternalSelectedId(patternId);
    }
    setExpandedId((currentId) => (
      currentId === patternId ? null : patternId
    ));
  };

  return (
    <motion.div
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
          selected={definition.id === selectedId}
          role={role}
          transition={transition}
          onApply={onPatternApply}
          onClick={() => handleItemClick(definition.id)}
        />
      ))}
      {definitions.length === 0 && (
        <p className="pattern-catalogue-empty">
          No patterns match this search.
        </p>
      )}
    </motion.div>
  );
}

function PatternCatalogueItem({
  definition,
  expanded,
  onApply,
  onClick,
  role,
  selected,
  transition,
}: {
  definition: PatternCatalogueDefinition;
  expanded: boolean;
  onApply?: (patternId: PatternId) => void;
  onClick: () => void;
  role: PatternCatalogueRole;
  selected: boolean;
  transition: { duration: number; ease?: 'easeOut' };
}) {
  const summary = formatPatternSummary(definition);
  const contentId = `pattern-details-${definition.id}`;

  return (
    <motion.article
      className={[
        'pattern-catalogue-item',
        selected ? 'is-selected' : '',
        expanded ? 'is-expanded' : '',
      ].filter(Boolean).join(' ')}
      layout="position"
      transition={transition}
    >
      <button
        type="button"
        aria-controls={contentId}
        aria-expanded={expanded}
        className="pattern-catalogue-item-header"
        onClick={onClick}
      >
        <span className="pattern-catalogue-item-title">
          {definition.name}
        </span>
        <span className="pattern-catalogue-item-summary">
          {summary}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="details"
            id={contentId}
            className="pattern-catalogue-item-reveal"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={transition}
          >
            <PatternExpandedContent
              definition={definition}
              role={role}
              onApply={onApply}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function PatternExpandedContent({
  definition,
  onApply,
  role,
}: {
  definition: PatternCatalogueDefinition;
  onApply?: (patternId: PatternId) => void;
  role: PatternCatalogueRole;
}) {
  const pattern = getDecodedPattern(definition);

  return (
    <div className="pattern-catalogue-item-content">
      <PatternPreview definition={definition} pattern={pattern} />
      <PatternDefinitionDetails
        definition={definition}
        onApply={onApply}
        pattern={pattern}
        role={role}
      />
    </div>
  );
}
