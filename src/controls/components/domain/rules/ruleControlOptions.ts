import {
  findMatchingRuleCatalogEntry,
  getRuleCatalogEntries,
} from '../../../../constants/rulePresets';
import type { Moore8Rule } from '../../../../simulation/rules/moore8Rule';
import {
  createRulePresetSource,
  type RuleCatalogEntry,
  type RulePresetSource,
  type RuleStateFamily,
} from '../../../../simulation/rules/ruleCatalog';
import type { RuleNeighborCount } from '../../../../simulation/rules/ruleTypes';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import type { SelectOption } from '../../ui/select/Select';
import {
  RULE_NEIGHBORHOODS,
  isStandardRuleNeighborhoodId,
  type RuleNeighborhoodId,
  type StandardRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';

export const CUSTOM_RULE_PRESET_VALUE = 'custom';

const RULE_PRESET_NAME_COLLATOR = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
});

export const RULE_PRESET_FAMILY_GROUPS = [
  { id: 'binary', label: 'Binary' },
  { id: 'generations', label: 'Generations' },
] as const satisfies readonly {
  id: RuleStateFamily;
  label: string;
}[];

/** Which catalogue the Rule configuration preset list browses. */
export type RulePresetCatalogSource =
  | 'current'
  | 'any'
  | StandardRuleNeighborhoodId;

export const RULE_PRESET_SOURCE_OPTIONS: readonly SelectOption<RulePresetCatalogSource>[] = [
  { label: 'Current', value: 'current' },
  { label: 'Any', value: 'any' },
  ...RULE_NEIGHBORHOODS.map((neighborhood) => ({
    label: neighborhood.label,
    value: neighborhood.id,
  })),
];

export const RULE_NEIGHBORHOOD_OPTIONS = RULE_NEIGHBORHOODS.map(
  (neighborhood) => ({
    label: neighborhood.label,
    value: neighborhood.id,
  }),
);

export const RULE_NEIGHBORHOOD_SHORT_LABELS = Object.fromEntries(
  [
    ...RULE_NEIGHBORHOODS.map((neighborhood) => [
      neighborhood.id,
      neighborhood.notationLabel,
    ]),
    ['custom', 'Custom'],
  ],
) as Record<RuleNeighborhoodId, string>;

export function getRulePresetOptions(
  neighborhoodId: RuleNeighborhoodId,
) {
  if (!isStandardRuleNeighborhoodId(neighborhoodId)) {
    return [];
  }

  const entries = getRuleCatalogEntries(neighborhoodId);

  return [
    ...RULE_PRESET_FAMILY_GROUPS.flatMap((group) => {
      const familyEntries = sortRulePresetEntries(
        entries.filter((entry) => entry.stateFamily === group.id),
      );

      return familyEntries.length === 0
        ? []
        : [
            {
              kind: 'group' as const,
              label: group.label,
              options: familyEntries.map((entry) => ({
                keywords: getRulePresetSearchText(entry),
                label: entry.name,
                value: entry.id,
              })),
            },
          ];
    }),
  ];
}

/**
 * What rule searches match besides the name: B/S/C notation (typed loosely,
 * e.g. "b36s23"), subtitle, state family, and behaviour traits.
 */
export function getRulePresetSearchText(
  entry: Pick<
    RuleCatalogEntry,
    'birth' | 'maxNeighborCount' | 'stateCount' | 'stateFamily' | 'subtitle' | 'survival' | 'traits'
  >,
) {
  return [
    formatRuleNotation(entry, { maxNeighborCount: entry.maxNeighborCount }),
    entry.subtitle,
    entry.stateFamily,
    ...(entry.traits ?? []),
  ].filter(Boolean).join(' ');
}

export function sortRulePresetEntries<
  Entry extends Pick<RuleCatalogEntry, 'id' | 'name' | 'provenance'>,
>(entries: readonly Entry[]) {
  return [...entries].sort((left, right) =>
    Number(left.provenance.nameOrigin === 'notation')
      - Number(right.provenance.nameOrigin === 'notation')
    || RULE_PRESET_NAME_COLLATOR.compare(left.name, right.name)
    || left.id.localeCompare(right.id),
  );
}

export function findMatchingRulePreset(
  rule: Moore8Rule,
  neighborhoodId: RuleNeighborhoodId,
) {
  if (!isStandardRuleNeighborhoodId(neighborhoodId)) {
    return undefined;
  }

  return findMatchingRuleCatalogEntry(
    neighborhoodId,
    rule,
  );
}

export function findDisplayedRulePreset(
  rule: Moore8Rule,
  neighborhoodId: RuleNeighborhoodId,
  source: RulePresetSource<StandardRuleNeighborhoodId> | null,
) {
  const matchingPreset = findMatchingRulePreset(rule, neighborhoodId);

  if (!source) {
    return matchingPreset;
  }

  return source.neighborhoodId === neighborhoodId
    && source.id === matchingPreset?.id
    ? matchingPreset
    : undefined;
}

export function getRulePreset(
  neighborhoodId: RuleNeighborhoodId,
  presetId: string,
) {
  if (!isStandardRuleNeighborhoodId(neighborhoodId)) {
    return undefined;
  }

  return getRuleCatalogEntries(neighborhoodId).find(
    (entry) => entry.id === presetId,
  );
}

export function createInstrumentRulePreset(
  entry: RuleCatalogEntry<'2d', StandardRuleNeighborhoodId>,
): Moore8Rule {
  return {
    birth: [...entry.birth] as RuleNeighborCount[],
    id: entry.id,
    name: entry.name,
    stateCount: entry.stateCount,
    survival: [...entry.survival] as RuleNeighborCount[],
  };
}

export function createInstrumentRulePresetSource(
  entry: RuleCatalogEntry<'2d', StandardRuleNeighborhoodId>,
) {
  return createRulePresetSource(entry);
}
