# ui-design-tokens

W3C Design Tokens (DTCG) JSON compiler outputting CSS custom properties, a Tailwind theme object, and typed TypeScript constants. Built with TypeScript for design systems, layouts, charts, and UI interaction, it runs locally in the browser and its test suite is fully testable offline.

## Problem

Design values scattered across Figma exports, CSS files, and config drift apart. Compiling one token source to every platform output keeps them in sync.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { compileTokens } from 'ui-design-tokens';

const tokens = compileTokens({ color: { primary: { $value: '#3366ff', $type: 'color' } } });
console.log(tokens.css);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Nested token documents flatten to kebab-case names (`color-surface-background`). The compiler emits `:root` CSS variables, a nested Tailwind `theme.extend`-shaped object, and an `as const` TS module with a `DesignTokenName` union type.

## Usage

```ts
import { toCssVariables } from 'ui-design-tokens';

const css = toCssVariables(tokens);
```

## License

Apache-2.0. See [LICENSE](LICENSE).
