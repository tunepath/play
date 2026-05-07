/**
 * Lightweight data generators. We avoid pulling in faker to keep the
 * dependency surface small — these are sufficient for HRMS test data.
 */

let counter = 0;

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T,>(arr: readonly T[]): T => arr[randomInt(0, arr.length - 1)];

const FIRST_NAMES = ['Aarav', 'Diya', 'Kabir', 'Aanya', 'Vihaan', 'Saanvi', 'Arjun', 'Myra'];
const LAST_NAMES = ['Sharma', 'Iyer', 'Khan', 'Reddy', 'Patel', 'Singh', 'Mehta', 'Kapoor'];
const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Sales', 'Operations'];
const DESIGNATIONS = ['Software Engineer', 'HR Executive', 'Accountant', 'Sales Lead'];

export const stamp = () => `${Date.now()}-${++counter}`;

export const fakeName = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;

export const fakeEmail = (prefix = 'qa-test') =>
  `${prefix}-${stamp()}@example.com`;

export const fakeMobile = () => `9${randomInt(100_000_000, 999_999_999)}`;

export const fakeEmployee = () => ({
  firstName: pick(FIRST_NAMES),
  lastName: pick(LAST_NAMES),
  email: fakeEmail('qa-emp'),
  mobile: fakeMobile(),
  department: pick(DEPARTMENTS),
  designation: pick(DESIGNATIONS),
});

export const fakeLeaveRequest = () => ({
  reason: `Automation test leave ${stamp()}`,
  fromDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
  toDate: new Date(Date.now() + 8 * 86_400_000).toISOString().slice(0, 10),
});

export const fakeAnnouncement = () => ({
  title: `QA test announcement ${stamp()}`,
  body: `This announcement is created by an automated test run. Stamp ${stamp()}.`,
});
