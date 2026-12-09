# StockPilot — Brand Visual Specification

**Design direction:** Apple keynote product-page aesthetics, adapted for a professional, dark-mode-first financial research product. The interface should communicate precision, trustworthiness, transparency, and analytical clarity — not trading excitement.

## 1. Material and texture

- Flat, matte surfaces with solid color fills.
- Clean, precise 1px borders and restrained separators.
- No decorative textures, gradients, grain, or glossy materials.
- Cards should feel like carefully structured information surfaces, not floating glass panels.
- Shadows should be absent or extremely subtle.

## 2. Corner-radius discipline

| Element | Radius |
|---|---:|
| Main information cards | 8px |
| Input fields and buttons | 6px |
| Status labels and compact chips | 4px |
| Tables and separators | 0px |

Avoid oversized rounded containers and excessive pill-shaped elements.

## 3. Spacing system

Use a consistent 4px base grid.

| Application | Spacing |
|---|---:|
| Tight inline spacing | 4–8px |
| Related elements | 12px |
| Standard component padding | 16px |
| Card-to-card spacing | 24px |
| Section spacing | 32px |
| Major page sections | 48–64px |

Prioritize generous whitespace and clear grouping over dense dashboard layouts.

## 4. Typography hierarchy

Use SF Pro Display / SF Pro Text, with system sans-serif fallbacks.

| Role | Size / Line height | Weight |
|---|---|---|
| Hero / page title | 32 / 38px | Semibold 600 |
| Section heading | 24 / 30px | Semibold 600 |
| Card heading | 18 / 24px | Semibold 600 |
| Primary body | 14 / 20px | Regular 400 |
| Secondary text | 12 / 16px | Regular 400 |
| Eyebrow / metadata | 11 / 14px | Medium 500 |
| Key financial metrics | 28 / 34px | Semibold 600 |

Use tabular numerals for financial figures, supply, multipliers, NAV, and percentage deviations. Establish hierarchy through weight, size, and spacing rather than decorative treatments.

## 5. Base Blue — #0000FF

Base Blue is the **only primary accent color**.

Use it selectively for:
- Primary interactive actions.
- Selected navigation and active tabs.
- Focus indicators and interactive links.
- One highlighted data series or key analytical selection.

Do not use it for:
- Decorative backgrounds or large color-filled areas.
- General body text or financial figures.
- Positive/negative market indicators.
- Unrelated icons, borders, or ornamental details.

Blue should communicate interaction and selection, never market performance.

## 6. Dark-mode-first surfaces

| Surface / role | Color |
|---|---|
| Main application background | Gray 100 — `#0A0B0D` |
| Main card surfaces | Near-black, derived from `#0A0B0D` |
| Secondary surfaces | Gray 80 — `#32353D` |
| Primary text | White — `#FFFFFF` |
| Secondary text | Gray 30 — `#B1B7C3` |
| Tertiary text | Gray 60 — `#5B616E` |
| Subtle borders | Gray 80 — `#32353D` |
| Disabled / low-emphasis elements | Gray 15 / Gray 10 |

Use depth through subtle tonal separation, borders, and typography. Preserve strong text contrast. Do not introduce additional accent colors or replace the supplied Base palette.

## 7. Semantic alert colors

- **Alert red `#FC401F`:** Critical risk flags, failed validation, and watchlist deviations at or above the 5% alert threshold.
- **Positive green `#66C800`:** Confirmed healthy reference feeds, successful validation, and healthy operational states.

Both colors must be semantic, not decorative. Do not use green to imply a buy recommendation or red to imply a sell recommendation. Premium/discount figures should remain neutral unless a clearly defined risk condition applies.

## 8. Forbidden visual treatments

- Gradients, gradient glows, and neon effects.
- Glassmorphism, frosted glass, and translucent floating cards.
- Generic AI dashboard chrome.
- Excessive rounded rectangles and oversized pill buttons.
- Unnecessary shadows, glossy surfaces, and ornamental animations.
- Random colors outside the fixed palette.
- Decorative blue elements without interactive or analytical meaning.
- Trading-terminal aesthetics, casino-like visual effects, or promotional financial hype.

**Design principle:** StockPilot should look like a precise research instrument built with the restraint of an Apple product page. Every color, border, number, and interaction must have a clear purpose.
