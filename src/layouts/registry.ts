import type { LayoutDefinition } from "./types";
import { SplitLayout } from "./SplitLayout";
import { FocusLayout } from "./FocusLayout";

/** Register brief layouts here. */
export const layouts: LayoutDefinition[] = [
  { id: "split", label: "Split", Component: SplitLayout },
  { id: "focus", label: "Focus", Component: FocusLayout },
];

export const layoutIds = layouts.map((l) => l.id);
export const layoutOptions = layouts.map((l) => ({ value: l.id, label: l.label }));

export function getLayout(id: string): LayoutDefinition {
  return layouts.find((l) => l.id === id) ?? layouts[0];
}
