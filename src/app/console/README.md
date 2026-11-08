# CA Console

The CA console is a debug and experimentation surface. It is not meant to become a second control panel. Prefer console commands for hidden effects, inspection, import/export helpers, and deliberate overrides that the normal UI should not expose.

## File Map

- `CaConsole.tsx` owns the overlay UI, keyboard handling, command execution, autocomplete, log rendering, filters, copy behavior, and JSON pretty print toggle.
- `CaConsole.css` owns console-specific styles.
- `caConsoleRegistry.ts` owns command registration and discovery.
- `caConsoleParser.ts` owns command-name, token, completion, and raw-argument parsing.
- `registerCoreConsoleCommands.ts` owns built-in commands.
- `../../state/useCaConsoleStore.ts` owns visibility, logs, persisted command history, and debug logging helpers. It stays in `src/state` to match the project convention for Zustand stores.

## Command Intent

- Keep core commands small and console-native.
- Add normal UI duplicates only when console behavior is intentionally different, such as `brush.size` overriding the slider range.
- Register component/system experiments near the code that owns the effect when they depend on local refs, render passes, or transient controllers.
- Use Zustand only for meaningful shared state, not just to make a local experiment globally reachable.

## Naming

- `brush.*` for brush behavior and console-only overrides.
- `view.*` for viewport or display-mode commands.
- `visual.*` for visual experiments.
- `snapshot.*` for snapshot import/export.
- `swatches.*` for color-picker history and saved palettes.
- `debug.*` for inspection and probes.

`visual.output [composed|texture|toggle]` controls the session-only 2D output
source. Texture output shows simulation RGB directly with opaque alpha and
keeps the normal visual configuration dormant. It is deliberately unavailable
for Volume and is not serialized in snapshots. The
[engine README](../../simulation/engine/README.md) owns rendering details.

## Command Options

Commands are registered with `registerCaConsoleCommand`.

- `inputMode: 'tokens'` is the default shell-like parser.
- `inputMode: 'raw'` preserves the input tail in `meta.rawArgs`; use it for JSON blobs and payload-style commands.
- `historyMode: 'persist'` stores the command across reloads.
- `historyMode: 'session'` keeps the command available until reload.
- `historyMode: 'skip'` excludes the command from history.
- If `historyMode` is omitted, token commands persist and raw commands are session-only.

## History And Logs

- Command history is capped at 100 entries.
- Adjacent duplicate commands collapse.
- Persisted history uses `localStorage` key `ca2-console-history-v1`.
- Logs are session-only and capped separately.
- Copy respects the active text/channel filters and the JSON pretty print toggle.

## Autocomplete

- Command-name autocomplete comes from the registry.
- Argument autocomplete is command-local via `complete(context, args)`.
- Accepting a suggestion should expose suggestions for the next token if available.
- For finite single-argument commands, return no suggestions after the argument is already filled.

## Adding A Command

1. Decide whether the command belongs in core or should be registered by the owning component/system.
2. Pick a namespaced id that describes the instrument surface, not the implementation detail.
3. Use `inputMode: 'raw'` only when token parsing would corrupt the payload.
4. Set `historyMode` only when the default is wrong.
5. Add `complete()` for small finite argument sets.
6. Log a useful result payload through `context.log`.
7. Keep help text honest when the command is an override or experimental behavior.
