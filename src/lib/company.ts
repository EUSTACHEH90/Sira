const COLORS = ["#0b7a43", "#c2261b", "#1d4ed8", "#b45309", "#7c3aed", "#0e7490", "#be185d"];

/** Une couleur stable par compagnie, pour son monogramme. */
export function companyColor(slug: string): string {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

/** « SBTA » reste « SBTA » ; « Faso Voyages » devient « FV » ; « Rakieta » devient « R ». */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 1 && words[0].length <= 4 && words[0] === words[0].toUpperCase()) return words[0];
  return words
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}