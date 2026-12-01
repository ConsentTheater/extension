import { expect, it } from 'vitest';
import { loadPlaybill } from '@consenttheater/playbill';
import { detectSuspiciousPattern } from '../src/lib/pattern-detector';
import { matchCookie, type TrackerDB } from '../src/lib/tracker-matcher';
import { groupByDomain } from '../src/ui/domain-groups';

const db = loadPlaybill('full') as unknown as TrackerDB;

function cookie(name: string, value = 'deny') {
  return {
    name, value, domain: 'example.test', path: '/', secure: true, httpOnly: false,
    sameSite: 'lax', isThirdParty: false, ...matchCookie(db, name),
    suspicionLevel: detectSuspiciousPattern(name, value).level,
  };
}

it('keeps the domain minimal for the five WP Consent API choices', () => {
  const cookies = ['functional', 'marketing', 'preferences', 'statistics', 'statistics-anonymous']
    .map(category => cookie(`wp_consent_${category}`));
  expect(cookies.every(c => c.category === 'consent' && c.consent_burden === 'minimal')).toBe(true);
  expect(cookies.at(-1)?.suspicionLevel).toBe('high');
  expect(groupByDomain(cookies)[0].worstBurden).toBe('minimal');
});

it('keeps suspected IDs separate from the strongest catalogue burden', () => {
  const security = cookie('CloudFront-Key-Pair-Id', 'test-key');
  const unknown = cookie('example_test_visitor_id', 'test-id');
  expect(security).toMatchObject({ category: 'security', consent_burden: 'minimal', suspicionLevel: 'high' });
  expect(unknown.suspicionLevel).toBe('high');
  expect(groupByDomain([security])[0].worstBurden).toBe('minimal');
  expect(groupByDomain([unknown])[0].worstBurden).toBeNull();
  expect(groupByDomain([unknown, security])[0].worstBurden).toBe('minimal');
  expect(groupByDomain([unknown, cookie('_fbp'), security])[0].worstBurden).toBe('required_strict');
});
