/**
 * StockPilot brand theme — from brand-assets/brand-spec.md.
 *
 * Dark-mode-first, flat matte surfaces, 1px borders, disciplined radii
 * (cards 8px, inputs/buttons 6px, chips 4px) and a 4px spacing grid.
 * Base Blue #0000FF is the only accent and means interaction/selection,
 * never market performance. Red and green are semantic only.
 */

export const COLOR = {
  bg: "#0A0B0D",
  card: "#1B1D21",
  inset: "#101215",
  border: "#32353D",
  text: "#FFFFFF",
  secondary: "#B1B7C3",
  tertiary: "#5B616E",
  blue: "#0000FF",
  red: "#FC401F",
  green: "#66C800",
} as const;

export const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', " +
  "'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export const TABULAR = { fontVariantNumeric: "tabular-nums" } as const;

export const cardStyle = {
  background: COLOR.card,
  border: `1px solid ${COLOR.border}`,
  borderRadius: 8,
} as const;

export const inputStyle = {
  background: COLOR.inset,
  border: `1px solid ${COLOR.border}`,
  borderRadius: 6,
  color: COLOR.text,
  padding: "10px 12px",
  fontSize: 15,
  fontFamily: "inherit",
  outline: "none",
} as const;

export const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 500,
  color: COLOR.secondary,
  letterSpacing: 0.4,
  marginBottom: 6,
} as const;

export const primaryButtonStyle = {
  background: COLOR.blue,
  color: COLOR.text,
  border: "none",
  borderRadius: 6,
  padding: "11px 22px",
  fontSize: 15,
  fontWeight: 600,
  fontFamily: "inherit",
  cursor: "pointer",
} as const;

export const ghostButtonStyle = {
  background: "transparent",
  border: `1px solid ${COLOR.border}`,
  borderRadius: 6,
  color: COLOR.secondary,
  padding: "7px 14px",
  fontSize: 13,
  fontFamily: "inherit",
  cursor: "pointer",
} as const;

export const chipBaseStyle = {
  display: "inline-flex",
  alignItems: "center",
  borderRadius: 4,
  padding: "4px 10px",
  fontSize: 12,
  fontWeight: 500,
  whiteSpace: "nowrap",
} as const;

export const grayChipStyle = {
  ...chipBaseStyle,
  background: COLOR.border,
  color: COLOR.secondary,
} as const;

export const sectionHeadingStyle = {
  fontSize: 15,
  fontWeight: 600,
  color: COLOR.text,
  margin: "20px 0 4px",
} as const;

export const hairlineRowStyle = {
  padding: "9px 0",
  borderBottom: `1px solid ${COLOR.border}`,
  fontSize: 14,
  color: COLOR.text,
} as const;
