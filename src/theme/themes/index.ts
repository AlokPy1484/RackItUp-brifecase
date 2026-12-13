import type { ThemeDefinition } from "../tokens";
import { shadcn } from "./shadcn";
import { paper } from "./paper";
import { midnight } from "./midnight";
import { terminal } from "./terminal";

/** Register themes here. Order = order in the appearance switcher. */
export const themes: ThemeDefinition[] = [shadcn, paper, midnight, terminal];
