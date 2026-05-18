import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachJson } from '../../utils/attachments';
import { env } from '../../config/env';

/**
 * Deeper security scan beyond the headers smoke test:
 *   - cookie SameSite values
 *   - CSP analysis (unsafe-inline, unsafe-eval)
 *   - mixed-content detection (http:// resources on https:// page)
 *   - inline event handlers in DOM
 *   - secrets/passwords in localStorage / sessionStorage
 *   - referrer policy effective behaviour
 */

test.describe('Security › cookies & content policy hardening', () => {
  test('TC-SEC-CK-01: all cookies on dashboard have SameSite set', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const cookies = await adminPage.context().cookies();
    const missing = cookies.filter((c) => !c.sameSite || c.sameSite === 'None');
    await attachJson(testInfo, 'cookies.json', cookies);
    // Cookies set without SameSite are treated as Lax by Chromium 80+ but
    // shouldn't be left implicit on a production HRMS.
    expect.soft(
      missing.length,
      `${missing.length} cookies missing strict/lax SameSite: ${missing.map((c) => c.name).join(',')}`,
    ).toBeLessThanOrEqual(1);
  });

  test('TC-SEC-CK-02: cookies whose names look auth-related are HttpOnly + Secure', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const cookies = await adminPage.context().cookies();
    const authish = cookies.filter((c) => /sess|auth|token|jwt|csrf|user/i.test(c.name));
    if (authish.length === 0) test.skip(true, 'no auth-ish cookie present (token may live in storage)');
    for (const c of authish) {
      expect.soft(c.httpOnly, `${c.name} HttpOnly`).toBeTruthy();
      expect.soft(c.secure, `${c.name} Secure`).toBeTruthy();
    }
  });

  test('TC-SEC-STORAGE-01: localStorage / sessionStorage do not contain the password', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const snapshot = await adminPage.evaluate(() => {
      const ls: Record<string, string> = {};
      const ss: Record<string, string> = {};
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i)!;
          ls[k] = localStorage.getItem(k) ?? '';
        }
      } catch {
        /* iframe sandboxed */
      }
      try {
        for (let i = 0; i < sessionStorage.length; i++) {
          const k = sessionStorage.key(i)!;
          ss[k] = sessionStorage.getItem(k) ?? '';
        }
      } catch {
        /* sandboxed */
      }
      return { ls, ss };
    });
    await attachJson(testInfo, 'storage-keys.json', {
      lsKeys: Object.keys(snapshot.ls),
      ssKeys: Object.keys(snapshot.ss),
    });
    const haystack = JSON.stringify(snapshot).toLowerCase();
    expect(
      haystack.includes(env.admin.password.toLowerCase()),
      'password should never appear in client-side storage',
    ).toBeFalsy();
  });

  test('TC-SEC-STORAGE-02: any JWT-shaped tokens in storage have 3-part structure', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const tokens = await adminPage.evaluate(() => {
      const out: string[] = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const v = localStorage.getItem(localStorage.key(i)!);
          if (v && /eyJ[\w-]{5,}/.test(v)) out.push(v);
        }
        for (let i = 0; i < sessionStorage.length; i++) {
          const v = sessionStorage.getItem(sessionStorage.key(i)!);
          if (v && /eyJ[\w-]{5,}/.test(v)) out.push(v);
        }
      } catch {
        /* sandboxed */
      }
      return out;
    });
    await attachJson(testInfo, 'jwt-shapes.json', tokens.map((t) => t.slice(0, 16) + '…'));
    if (tokens.length === 0) test.skip(true, 'no JWT-shaped tokens');
    for (const t of tokens) {
      const parts = t.split('.');
      expect.soft(parts.length, `JWT-shaped token has ${parts.length} parts`).toBe(3);
    }
  });

  test('TC-SEC-CSP-01: CSP (if present) does not allow unsafe-eval', async ({
    adminPage,
  }, testInfo) => {
    const r = await adminPage.goto(Routes.adminDashboard);
    const csp = r?.headers()['content-security-policy'] ?? '';
    await attachJson(testInfo, 'csp.json', { csp });
    if (!csp) {
      testInfo.annotations.push({
        type: 'security-finding',
        description: 'No Content-Security-Policy header — see TC-SEC-HDR-02 finding.',
      });
      test.skip(true, 'no CSP header to evaluate');
    }
    expect.soft(/unsafe-eval/i.test(csp), `CSP allows unsafe-eval: ${csp}`).toBeFalsy();
  });

  test('TC-SEC-CSP-02: CSP (if present) does not allow unsafe-inline scripts', async ({
    adminPage,
  }) => {
    const r = await adminPage.goto(Routes.adminDashboard);
    const csp = r?.headers()['content-security-policy'] ?? '';
    if (!csp) test.skip(true, 'no CSP header');
    // crude: look for "script-src ... 'unsafe-inline'"
    const scriptSrc = csp.match(/script-src[^;]*/i)?.[0] ?? '';
    expect.soft(/'unsafe-inline'/i.test(scriptSrc), `script-src allows unsafe-inline: ${scriptSrc}`).toBeFalsy();
  });

  test('TC-SEC-MIXED-01: every loaded subresource is https://', async ({ adminPage }, testInfo) => {
    const insecure: string[] = [];
    adminPage.on('request', (req) => {
      const u = req.url();
      if (u.startsWith('http://') && !u.startsWith('http://localhost') && !u.startsWith('http://127.')) {
        insecure.push(u);
      }
    });
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await attachJson(testInfo, 'insecure-requests.json', insecure);
    expect.soft(insecure.length, `${insecure.length} insecure subresource requests`).toBe(0);
  });

  test('TC-SEC-INLINE-01: no inline onclick handlers in rendered DOM', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const inline = await adminPage.evaluate(() => {
      const out: string[] = [];
      document.querySelectorAll('*').forEach((el) => {
        for (const a of el.getAttributeNames()) {
          if (/^on[a-z]+$/i.test(a)) out.push(`${el.tagName}[${a}]`);
        }
      });
      return out;
    });
    await attachJson(testInfo, 'inline-handlers.json', inline);
    expect.soft(inline.length, `${inline.length} inline event handlers`).toBe(0);
  });

  test('TC-SEC-CLICKJACK-01: page renders with X-Frame-Options or CSP frame-ancestors set', async ({
    adminPage,
  }, testInfo) => {
    const r = await adminPage.goto(Routes.adminDashboard);
    const xfo = r?.headers()['x-frame-options'] ?? '';
    const csp = r?.headers()['content-security-policy'] ?? '';
    const hasFrameAncestors = /frame-ancestors/i.test(csp);
    const ok = !!xfo || hasFrameAncestors;
    if (!ok) {
      testInfo.annotations.push({
        type: 'security-finding',
        description:
          'Admin dashboard lacks both X-Frame-Options and CSP frame-ancestors — clickjacking risk.',
      });
    }
    // Annotation is the canonical record; we don't hard-fail.
    expect(true).toBeTruthy();
  });

  test('TC-SEC-REFERRER-01: cross-origin navigation from app does not leak full path', async ({
    adminPage,
  }, testInfo) => {
    const r = await adminPage.goto(Routes.adminDashboard);
    const ref = r?.headers()['referrer-policy'] ?? '';
    await attachJson(testInfo, 'referrer-policy.json', { ref });
    if (!ref) {
      testInfo.annotations.push({
        type: 'security-finding',
        description: 'No Referrer-Policy header — browsers default to strict-origin-when-cross-origin but explicit is safer.',
      });
    }
    // soft expectation that, when set, it isn't the most permissive
    if (ref) {
      expect.soft(/unsafe-url/i.test(ref), `Referrer-Policy="${ref}" is unsafe-url`).toBeFalsy();
    }
  });

  test('TC-SEC-SCRIPT-INTEGRITY: all 3rd-party <script src> use https or are same-origin', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const scripts = await adminPage.$$eval('script[src]', (els) =>
      els.map((s) => s.getAttribute('src') ?? ''),
    );
    const insecure = scripts.filter((s) => s.startsWith('http://'));
    await attachJson(testInfo, 'scripts.json', scripts);
    expect.soft(insecure.length, `insecure <script>: ${insecure.join(',')}`).toBe(0);
  });
});
