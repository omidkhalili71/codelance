export type ProcessSlug =
  | "delivery"
  | "development"
  | "discovery"
  | "planning";

/** Order is the timeline; the copy lives in the messages files. */
export const processSteps: ProcessSlug[] = [
  "discovery",
  "planning",
  "development",
  "delivery",
];
