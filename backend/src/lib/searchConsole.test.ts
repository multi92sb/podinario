import { selectSite } from './searchConsole';

describe('selectSite', () => {
  const entries = [
    { siteUrl: 'https://example.com/', permissionLevel: 'siteOwner' },
    { siteUrl: 'sc-domain:podinario.rs', permissionLevel: 'siteFullUser' },
  ];

  it('finds the podinario property automatically', () => {
    expect(selectSite(entries)).toBe('sc-domain:podinario.rs');
  });

  it('prefers an explicitly configured property', () => {
    expect(selectSite(entries, 'https://podinario.rs/')).toBe('https://podinario.rs/');
  });

  it('returns null when the account has no access', () => {
    expect(
      selectSite([{ siteUrl: 'https://example.com/', permissionLevel: 'siteRestrictedUser' }]),
    ).toBeNull();
    expect(selectSite([])).toBeNull();
  });
});
