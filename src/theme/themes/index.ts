import type { ThemeDefinition } from "../tokens";
import { paper } from "./paper";
import { midnight } from "./midnight";
import { terminal } from "./terminal";

/** Register themes here. Order = order in the appearance switcher. */
export const themes: ThemeDefinition[] = [paper, midnight, terminal];
