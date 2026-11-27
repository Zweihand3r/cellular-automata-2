# Cellular automata rule and pattern research

This is dated research for 2D range-one/range-two outer-totalistic and standard
Generations rules, neighbourhoods, and fixed patterns. Baseline audit:
2026-08-12; expansion pass: 2026-09-06. Research recommendations describe those
baselines, not current implementation requirements.

## Findings and documents

| Reference | Contents |
| --- | --- |
| [Existing preset audit](existing-preset-audit.md) | Complete 155-preset baseline ledger, HoneyLife naming correction, evidence grades |
| [Neighborhoods and rules](neighborhoods-and-rules.md) | Exact masks/equivalences and candidate rules absent from that baseline |
| [Pattern catalog](pattern-catalog.md) | Source phases, dimensions, size bands, topology exclusions, and coverage gaps |
| [September expansion](catalogue-expansion-2026-09.md) | Dynamic-first curation, promotion status as of its stated date, breeders, gated queues, duplicate review |
| [Method and sources](method-and-sources.md) | Scope, evidence labels, notation conversion, pinned corpora, rights caveats, and validation limits |
| [Behaviour survey, Nov 2026](behaviour-survey-2026-11.md) | Measured behaviour of all 155 Moore 8 presets; focus fits and new focus candidates (Worms, Blobs, Crystals; outcomes noted) |

The baseline had valid rule values and no duplicate complete configurations.
Its HoneyFlock-labelled B38/S238/C2 was HoneyLife; the actual HoneyFlock was
absent. The strongest expansion evidence was Checkerboard-12 and hexagonal
6/18; Cross-8 had compact B0 collections. Hash had a named exact rule but weak
finite-object coverage. Other standard masks had weaker pattern evidence;
Far Corners was the strongest custom-mask appendix candidate.

The expansion favors moving, periodic, emitting, replicating, and growing
patterns. Size bands constrain initial width/height, not population or runtime
growth. Technical validity, topology support, and redistribution evidence are
separate gates; see the detailed reports before promoting a candidate.

## Runtime and research boundary

Runtime metadata is authoritative in
[patternDefinitions.ts](../../src/constants/patterns/patternDefinitions.ts);
normalized payloads live in [assets/patterns](../../src/assets/patterns/), and
corpus rights in [patternRights.ts](../../src/constants/patterns/patternRights.ts).
Current extension contracts belong to [patterns](../../src/simulation/patterns/README.md)
and [rules](../../src/simulation/rules/README.md). The app must not read research
documents or optional local research caches.

Keep durable methodology, conclusions, source pins/provenance, exclusions, and
evidence here. Bulk downloads, generated inventories, validation output, and
intermediate imports can remain untracked; promote reviewed findings into
runtime data or these documents. Avoid duplicating runtime manifests.

A pattern belongs to its complete neighbourhood + B/S/C. Preserve refractory
source states in Generations phases; binary conversion or silent rule/topology
substitution can change the object.
