import { afterEach, describe, expect, it } from 'vitest';
import { isOwnAuditSession } from '../../apps/gateway/src/services/audit/public-audit.controller.js';

describe('audit payments on a shared Stripe account', () => {
  const was = process.env.BRAND;
  afterEach(() => {
    if (was === undefined) delete process.env.BRAND;
    else process.env.BRAND = was;
  });

  it('Halla handles its own payments, including ones made before the brand stamp existed', () => {
    delete process.env.BRAND;
    expect(isOwnAuditSession({ kind: 'audit', brand: 'halla' })).toBe(true);
    expect(isOwnAuditSession({ kind: 'audit' })).toBe(true);
  });

  it('Halla ignores a Klaros payment', () => {
    delete process.env.BRAND;
    expect(isOwnAuditSession({ kind: 'audit', brand: 'klaros' })).toBe(false);
  });

  it('Klaros handles only payments stamped klaros, and ignores Halla ones with or without a stamp', () => {
    process.env.BRAND = 'klaros';
    expect(isOwnAuditSession({ kind: 'audit', brand: 'klaros' })).toBe(true);
    expect(isOwnAuditSession({ kind: 'audit', brand: 'halla' })).toBe(false);
    expect(isOwnAuditSession({ kind: 'audit' })).toBe(false);
  });

  it('ignores anything that is not an audit payment', () => {
    expect(isOwnAuditSession({ kind: 'subscription' })).toBe(false);
    expect(isOwnAuditSession(undefined)).toBe(false);
  });
});
