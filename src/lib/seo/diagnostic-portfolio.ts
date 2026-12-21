type PortfolioProject = { name: string; domain: string };

export function findPortfolioProject(input: string, projects: readonly PortfolioProject[]) {
  const value = input.trim();
  if (!value || /[\s\\]/.test(value)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return projects.find((project) => project.domain.toLowerCase().replace(/^www\./, "") === host) ?? null;
  } catch {
    return null;
  }
}
