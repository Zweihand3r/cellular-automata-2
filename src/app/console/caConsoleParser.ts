export type ParsedCaConsoleInput =
  | {
      ok: true;
      tokens: string[];
    }
  | {
      ok: false;
      error: string;
    };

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

  return {
    ok: true,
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

  const [commandInput = '', ...args] = parsedInput.tokens;
  const partial = trailingSpace
    ? ''
    : parsedInput.tokens[parsedInput.tokens.length - 1] ?? '';

  return {
    commandInput,
    args: trailingSpace ? args : args.slice(0, -1),
    partial,
    hasCommand: parsedInput.tokens.length > 0 && (trailingSpace || args.length > 0),
  };
}
