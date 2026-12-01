import type { LiveCookie } from './types/messages';

export const BURDEN_ORDER: Record<string, number> = { required_strict: 0, required: 1, contested: 2, minimal: 3 };

export interface DomainGroupData {
  domain: string;
  cookies: LiveCookie[];
  isThirdParty: boolean;
  hasKnown: boolean;
  worstBurden: string | null;
}

export function groupByDomain(cookies: LiveCookie[]): DomainGroupData[] {
  const map = new Map<string, LiveCookie[]>();
  for (const c of cookies) {
    const domain = c.domain.replace(/^\./, '');
    if (!map.has(domain)) map.set(domain, []);
    map.get(domain)!.push(c);
  }

  return Array.from(map.entries())
    .map(([domain, cookies]) => {
      const isThirdParty = cookies.some(c => c.isThirdParty);
      const hasKnown = cookies.some(c => c.company);
      const worstBurden = cookies.reduce<string | null>((worst, c) => {
        if (!c.consent_burden) return worst;
        if (!worst) return c.consent_burden;
        return (BURDEN_ORDER[c.consent_burden] ?? 4) < (BURDEN_ORDER[worst] ?? 4) ? c.consent_burden : worst;
      }, null);

      return { domain, cookies, isThirdParty, hasKnown, worstBurden };
    })
    .sort((a, b) => {
      if (a.isThirdParty !== b.isThirdParty) return a.isThirdParty ? -1 : 1;
      return a.domain.localeCompare(b.domain);
    });
}
