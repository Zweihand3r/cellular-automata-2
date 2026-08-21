import type { PatternId } from '../constants/patterns/patternDefinitions';
import {
  type FixedPatternSelection,
  type FixedPatternSettings,
} from '../simulation/patterns/fixedPattern';
import { getPatternDefinition } from '../simulation/patterns/patternCatalog';
import {
  getPatternDocumentedRule,
  matchesPatternDocumentedRule,
} from '../simulation/patterns/patternRules';
import { useInstrumentStore } from './useInstrumentStore';
import { notify } from './useNotificationStore';
import { usePatternCatalogueStore } from './usePatternCatalogueStore';

export function applyCurrentSeedWithPatternRulePolicy() {
  const state = useInstrumentStore.getState();

  if (state.seedModeId === 'fixed') {
    applyPatternRulePolicy(state.fixedSeedPattern.patternId);
  }

  state.applyCurrentSeed();
}

export function reseedCanvasWithPatternRulePolicy() {
  const state = useInstrumentStore.getState();

  if (state.seedModeId === 'fixed') {
    applyPatternRulePolicy(state.fixedSeedPattern.patternId);
  }

  state.reseedCanvas();
}

export function applyFixedSeedPatternWithRulePolicy(patternId: PatternId) {
  applyPatternRulePolicy(patternId);
  useInstrumentStore.getState().applyFixedSeedPattern(patternId);
}

export function applyFixedSeedSelectionWithRulePolicy(
  selection: FixedPatternSelection,
) {
  applyPatternRulePolicy(selection.patternId);
  useInstrumentStore.getState().applyFixedSeedPattern(selection);
}

export function selectFixedSeedSelectionPreview(
  selection: FixedPatternSelection,
) {
  useInstrumentStore.getState().selectFixedSeedPatternPreview(selection);
}

export function setFixedSeedPatternWithRulePolicy(
  selection: FixedPatternSettings,
) {
  applyPatternRulePolicy(selection.patternId);
  useInstrumentStore.getState().setFixedSeedPattern(selection);
}

export function selectFixedBrushPatternWithRulePolicy(patternId: PatternId) {
  applyPatternRulePolicy(patternId);
  useInstrumentStore.getState().selectFixedBrushPattern(patternId);
}

export function setFixedBrushPatternWithRulePolicy(
  selection: FixedPatternSelection,
) {
  applyPatternRulePolicy(selection.patternId);
  useInstrumentStore.getState().setFixedBrushPattern(selection);
}

export function activateFixedBrushPatternWithRulePolicy() {
  const state = useInstrumentStore.getState();

  applyPatternRulePolicy(state.fixedBrushPattern.patternId);
  state.useFixedPatternBrush();
}

export function applyCurrentBrushPatternRulePolicy() {
  const state = useInstrumentStore.getState();

  if (state.brushShape === 'pattern') {
    applyPatternRulePolicy(state.fixedBrushPattern.patternId);
  }
}

function applyPatternRulePolicy(patternId: PatternId) {
  if (
    usePatternCatalogueStore.getState().patternRulePolicy !== 'documented'
  ) {
    return;
  }

  applyPatternDocumentedRuleWithUndo(patternId);
}

function applyPatternDocumentedRuleWithUndo(patternId: PatternId) {
  const instrument = useInstrumentStore.getState();
  const previousConfiguration = instrument.applyPatternDocumentedRule(
    patternId,
  );

  if (!previousConfiguration) {
    return;
  }

  const definition = getPatternDefinition(patternId);
  const documentedRule = getPatternDocumentedRule(definition);

  notify(
    `Applied pattern rule: ${documentedRule.name} · ${documentedRule.neighborhoodLabel}.`,
    {
      actions: [
        {
          label: 'Undo',
          onClick: () => {
            const currentState = useInstrumentStore.getState();

            if (matchesPatternDocumentedRule(
              definition,
              currentState.rule,
              currentState.ruleNeighborhoodMask,
            )) {
              currentState.restoreRuleConfiguration(previousConfiguration);
            }
          },
        },
      ],
    },
  );
}
