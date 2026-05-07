/**
 * Input-validation payloads. These exercise *client-side* validation only —
 * we submit and verify the form rejects/sanitizes them. We never persist them.
 */

export const xssPayloads = [
  `<script>alert(1)</script>`,
  `<img src=x onerror=alert(1)>`,
  `"><svg/onload=alert(1)>`,
  `javascript:alert(1)`,
  `<iframe src="javascript:alert(1)">`,
  `'"--></style></script><script>alert(1)</script>`,
];

export const sqlInjectionPayloads = [
  `' OR '1'='1`,
  `' OR 1=1 --`,
  `'; DROP TABLE users; --`,
  `" OR ""="`,
  `admin' --`,
  `' UNION SELECT NULL,NULL --`,
];

export const longText = (n: number) => 'a'.repeat(n);

export const unicodePayloads = [
  '日本語テスト',
  '😀🚀💼',
  'Ñoño déjà vu',
  'العَرَبِيَّة',
  '‮evil',
];

export const invalidEmails = [
  '',
  ' ',
  'plainaddress',
  '@no-local-part.com',
  'no-at-sign.com',
  'two@@at.com',
  'spaces in@addr.com',
  'trailing-dot.@addr.com',
  'no-tld@example',
  'a@b',
];

export const validEmails = [
  'user@example.com',
  'user.name+tag@example.co.in',
  'a@b.co',
];

export const invalidMobiles = [
  '',
  '12',
  'abcdefghij',
  '12345678901234567890',
  '+++123',
];

export const validIndianMobiles = [
  '9876543210',
  '+919876543210',
  '+91-9876543210',
];

export const invalidPasswords = [
  '',
  ' ',
  'a',
  '1',
];

export const boundaryNumbers = {
  zero: 0,
  one: 1,
  negative: -1,
  veryLarge: Number.MAX_SAFE_INTEGER,
  decimal: 1.5,
  notANumber: 'NaN',
};

export const dateBoundaries = {
  past100Years: '1925-01-01',
  yesterday: new Date(Date.now() - 86_400_000).toISOString().slice(0, 10),
  today: new Date().toISOString().slice(0, 10),
  tomorrow: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
  future100Years: '2126-01-01',
  invalid: 'not-a-date',
  feb30: '2024-02-30',
};
