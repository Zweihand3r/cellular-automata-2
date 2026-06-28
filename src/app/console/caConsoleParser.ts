export type ParsedCaConsoleInput =
  | {
      ok: true;
      args: string[];
      commandName: string;
      rawArgs: string;
      tokens: string[];
    }
  | {
      ok: false;
      error: string;
    };

export type ParsedCaConsoleCommandName =
  | {
      ok: true;
      commandName: string;
      rawArgs: string;
    }
  | {
      ok: false;
      error: string;
    };

export function parseCaConsoleCommandName(input: string): ParsedCaConsoleCommandName {
  const leadingWhitespaceLength = input.length - input.trimStart().length;
  const commandInput = input.slice(leadingWhitespaceLength);
  const commandNameMatch = commandInput.match(/^\S+/);

  if (!commandNameMatch) {
    return {
      ok: false,
      error: 'Command is required.',
    };
  }

  const commandName = commandNameMatch[0];

  return {
    ok: true,
    commandName,
    rawArgs: commandInput.slice(commandName.length).trimStart(),
  };
}

export function parseCaConsoleInput(input: string): ParsedCaConsoleInput {
  const tokens: string[] = [];
  let currentToken = '';
  let quote: '"' | "'" | null = null;
  let isEscaping = false;

  for (const character of input.trim()) {
    if (isEscaping) {
      currentToken += character;
      isEscaping = false;
      continue;
    }

    if (character === '\\') {
      isEscaping = true;
      continue;
    }

    if (quote) {
      if (character === quote) {
        quote = null;
      } else {
        currentToken += character;
      }
      continue;
    }

    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }

    if (/\s/.test(character)) {
      if (currentToken.length > 0) {
        tokens.push(currentToken);
        currentToken = '';
      }
      continue;
    }

    currentToken += character;
  }

  if (isEscaping) {
    currentToken += '\\';
  }

  if (quote) {
    return {
      ok: false,
      error: `Unclosed ${quote === '"' ? 'double' : 'single'} quote.`,
    };
  }

  if (currentToken.length > 0) {
    tokens.push(currentToken);
  }

  const [commandName, ...args] = tokens;

  if (!commandName) {
    return {
      ok: false,
      error: 'Command is required.',
    };
  }

  const commandNameInput = parseCaConsoleCommandName(input);

  if (!commandNameInput.ok) {
    return commandNameInput;
  }

  return {
    ok: true,
    args,
    commandName,
    rawArgs: commandNameInput.rawArgs,
    tokens,
  };
}

export function parseCaConsoleCompletionInput(input: string) {
  const trailingSpace = /\s$/.test(input);
  const parsedInput = parseCaConsoleInput(input);

  if (!parsedInput.ok) {
    return {
      commandInput: '',
      args: [] as string[],
      partial: '',
      hasCommand: false,
    };
  }

  const { args, commandName: commandInput, tokens } = parsedInput;
  const partial = trailingSpace
    ? ''
    : tokens[tokens.length - 1] ?? '';

  return {
    commandInput,
    args: trailingSpace ? args : args.slice(0, -1),
    partial,
    hasCommand: parsedInput.tokens.length > 0 && (trailingSpace || args.length > 0),
  };
}
