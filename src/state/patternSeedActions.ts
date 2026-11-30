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
import {
  cancelPendingPatternPayload,
  prepareLatestPatternPayload,
} from './patternPayloadActions';

export async function applyCurrentSeedWithPatternRulePolicy() {
  let state = useInstrumentStore.getState();

  if (state.seedModeId === 'fixed') {
    const patternId = state.fixedSeedPattern.patternId;

    if (
      !(await prepareLatestPatternPayload('seed', patternId))
    ) {
      return;
    }

    state = useInstrumentStore.getState();

    if (
      state.seedModeId !== 'fixed'
      || state.fixedSeedPattern.patternId !== patternId
    ) {
      return;
    }

    applyPatternRulePolicy(patternId);
  } else {
    cancelPendingPatternPayload('seed');
  }

  await state.applyCurrentSeed();
}

export async function reseedCanvasWithPatternRulePolicy() {
  const state = useInstrumentStore.getState();

  if (state.seedModeId === 'fixed') {
    const patternId = state.fixedSeedPattern.patternId;

    if (
      !(await prepareLatestPatternPayload('seed', patternId))
    ) {
      return;
    }

    const currentState = useInstrumentStore.getState();

    if (
      currentState.seedModeId !== 'fixed'
      || currentState.fixedSeedPattern.patternId !== patternId
    ) {
      return;
    }

    applyPatternRulePolicy(patternId);
    // Rerolls a seeded age stamp's seed value (Noise, Smooth noise), then
    // applies.
    currentState.rerollSeed();
    return;
  }

  cancelPendingPatternPayload('seed');
  state.reseedCanvas();
}

export async function applyFixedSeedPatternWithRulePolicy(patternId: PatternId) {
  if (!(await prepareSeedPatternAction(patternId))) {
    return;
  }

  applyPatternRulePolicy(patternId);
  await useInstrumentStore.getState().applyFixedSeedPattern(patternId);
}

export async function applyFixedSeedSelectionWithRulePolicy(
  selection: FixedPatternSelection,
) {
  if (!(await prepareSeedPatternAction(selection.patternId))) {
    return;
  }

  applyPatternRulePolicy(selection.patternId);
  await useInstrumentStore.getState().applyFixedSeedPattern(selection);
}

export async function selectFixedSeedSelectionPreview(
  selection: FixedPatternSelection,
) {
  if (!(await prepareSeedPatternAction(selection.patternId))) {
    return;
  }

  await useInstrumentStore.getState().selectFixedSeedPatternPreview(selection);
}

export async function setFixedSeedPatternWithRulePolicy(
  selection: FixedPatternSettings,
) {
  if (!(await prepareSeedPatternAction(selection.patternId))) {
    return;
  }

  applyPatternRulePolicy(selection.patternId);
  await useInstrumentStore.getState().setFixedSeedPattern(selection);
}

export async function selectFixedBrushPatternWithRulePolicy(patternId: PatternId) {
  if (!(await prepareBrushPatternAction(patternId))) {
    return;
  }

  applyPatternRulePolicy(patternId);
  await useInstrumentStore.getState().selectFixedBrushPattern(patternId);
}

export async function setFixedBrushPatternWithRulePolicy(
  selection: FixedPatternSelection,
) {
  if (!(await prepareBrushPatternAction(selection.patternId))) {
    return;
  }

  applyPatternRulePolicy(selection.patternId);
  await useInstrumentStore.getState().setFixedBrushPattern(selection);
}

export async function activateFixedBrushPatternWithRulePolicy() {
  const state = useInstrumentStore.getState();

  if (!(await prepareBrushPatternAction(state.fixedBrushPattern.patternId))) {
    return;
  }

  applyPatternRulePolicy(state.fixedBrushPattern.patternId);
  await state.useFixedPatternBrush();
}

export async function applyCurrentBrushPatternRulePolicy() {
  const state = useInstrumentStore.getState();

  if (state.brushShape === 'pattern') {
    const patternId = state.fixedBrushPattern.patternId;

    if (!(await prepareBrushPatternAction(patternId))) {
      return;
    }

    const currentState = useInstrumentStore.getState();

    if (
      currentState.brushShape !== 'pattern'
      || currentState.fixedBrushPattern.patternId !== patternId
    ) {
      return;
    }

    applyPatternRulePolicy(patternId);
    return;
  }

  cancelPendingPatternPayload('brush');
}

async function prepareSeedPatternAction(patternId: PatternId) {
  return prepareLatestPatternPayload('seed', patternId);
}

async function prepareBrushPatternAction(patternId: PatternId) {
  return prepareLatestPatternPayload('brush', patternId);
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
