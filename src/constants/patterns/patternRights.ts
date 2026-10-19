export const PATTERN_RIGHTS = {
  user: {
    attribution: 'User-created pattern',
    license: 'Saved locally',
    url: null,
  },
  golly: {
    attribution: 'The Golly Gang',
    license: 'GPL-2.0-or-later',
    url: 'https://github.com/AlephAlpha/golly/blob/34de86c7ae41b9d82badb6fba6517418ea79dc05/docs/License.html',
  },
  'lifewiki-mirror': {
    attribution: 'LifeWiki pattern archive via Thomas Dunn',
    license: 'ISC mirror declaration; upstream terms may also apply',
    url: 'https://github.com/thomasdunn/cellular-automata-patterns/blob/da960825fd04aab401d040912d01ce1029172b18/package.json',
  },
} as const;

export type PatternRightsId = keyof typeof PATTERN_RIGHTS;
