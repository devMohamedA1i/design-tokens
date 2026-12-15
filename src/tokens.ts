export interface DesignToken {
  name: string;
  path: string[];
  value: string;
  type: string;
}

type TokenNode = {
  $value?: unknown;
  $type?: string;
  value?: unknown;
  type?: string;
  [key: string]: unknown;
};

function kebab(segment: string): string {
  return segment
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

export function flattenTokens(input: Record<string, unknown>, prefix: string[] = []): DesignToken[] {
  const out: DesignToken[] = [];
  for (const [key, raw] of Object.entries(input ?? {})) {
    const node = raw as TokenNode;
    const path = [...prefix, key];
    const value = node?.$value ?? node?.value;
    if (value !== undefined && typeof node === 'object' && node !== null) {
      out.push({
        name: path.map(kebab).join('-'),
        path,
        value: String(value),
        type: String(node.$type ?? node.type ?? 'value'),
      });
    } else if (typeof raw === 'object' && raw !== null) {
      out.push(...flattenTokens(raw as Record<string, unknown>, path));
    }
  }
  return out;
}

export function toCssVariables(tokens: DesignToken[]): string {
  const lines = tokens.map((t) => `  --${t.name}: ${t.value};`);
  return `:root {\n${lines.join('\n')}\n}\n`;
}

export function toTailwindTokens(tokens: DesignToken[]): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const token of tokens) {
    let cursor: Record<string, unknown> = root;
    token.path.forEach((segment, i) => {
      if (i === token.path.length - 1) {
        cursor[segment] = token.value;
      } else {
        const next = (cursor[segment] as Record<string, unknown>) ?? {};
        cursor[segment] = next;
        cursor = next;
      }
    });
  }
  return root;
}

export interface CompiledTokens {
  css: string;
  tailwind: Record<string, unknown>;
  typescript: string;
  tokens: DesignToken[];
}

export function compileTokens(input: Record<string, unknown>): CompiledTokens {
  const tokens = flattenTokens(input);
  const entries = tokens
    .map((t) => {
      const key = t.name.replace(/-/g, '_');
      const rendered = /^[A-Za-z_$][\w$]*$/.test(key) ? key : `'${key}'`;
      return `  ${rendered}: '${t.value.replace(/'/g, "\\'")}',`;
    })
    .join('\n');
  const typescript = `export const designTokens = {\n${entries}\n} as const;\nexport type DesignTokenName = keyof typeof designTokens;\n`;
  return { css: toCssVariables(tokens), tailwind: toTailwindTokens(tokens), typescript, tokens };
}
