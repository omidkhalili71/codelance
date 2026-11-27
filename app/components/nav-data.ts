// Kept in sync with the sections rendered in app/[locale]/page.tsx: a hidden
// section must not stay in the menu, or the link lands on nothing.
export const navSections = [
  "projects",
  "about",
  // Hidden with the section in app/[locale]/page.tsx.
  // "services",
  "process",
  "contact",
] as const;
