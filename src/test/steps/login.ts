import { Given, When, Then, Before } from '@cucumber/cucumber';
import { chromium, Browser, Page, BrowserContext } from 'playwright';
import assert from 'assert';
import path from 'path';
import fs from 'fs';
import Papa from 'papaparse';

type Cred = { username: string; password: string };

const storagePath = path.join(process.cwd(), 'storageState.json'); // optional
const csvPath = path.join(process.cwd(), 'src/data/credentials.csv');

let browser: Browser;
let context: BrowserContext;
let page: Page;

// Load CSV once
function loadAccounts(): Cred[] {
  if (!fs.existsSync(csvPath)) throw new Error(`CSV not found: ${csvPath}`);
  const csvData = fs.readFileSync(csvPath, 'utf8');
  const parsed = Papa.parse(csvData, { header: true, skipEmptyLines: true });
  return (parsed.data as any[]).map(r => ({
    username: String(r.username || '').trim(),
    password: String(r.password || '').trim()
  })).filter(r => r.username && r.password);
}

// Partition by slave (so multiple slaves can share the same CSV)
function accountsForThisSlave(all: Cred[]): Cred[] {
  const totalSlaves = parseInt(process.env.TOTAL_SLAVES || '1', 10); // default 1 slave
  const slaveId = parseInt(process.env.SLAVE_ID || '0', 10);         // 0-based index
  return all.filter((_, idx) => (idx % totalSlaves) === slaveId);
}

// Simple round-robin across parallel runs in this process
let rr = 0;
Before(function () {
  const all = loadAccounts();
  const mine = accountsForThisSlave(all);
  if (mine.length === 0) throw new Error(`No accounts for SLAVE_ID=${process.env.SLAVE_ID || 0}`);
  this.credentials = mine[rr % mine.length];  // rotate
  rr++;
});

Given('Student access the URL given', async function () {
  browser = await chromium.launch({ headless: true }); // headless for load
  context = await browser.newContext();
  page = await context.newPage();
  await page.goto('https://oic-vbcs-dev-vb-frk0uwpiewks.builder.eu-frankfurt-1.ocp.oraclecloud.com/ic/builder/rt/UBooking/2.0/webApps/spacebookingapp-user/');
});

When('Student login based on their credentials', async function () {
  const { username, password } = this.credentials as Cred;

  await page.getByRole('textbox', { name: 'username@utp.edu.my' }).fill(username);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('textbox', { name: 'Enter the password for' }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();

  await page.waitForSelector('text=Space Filter', { timeout: 60_000 });
});

Then('Student reached Ubooking Home Page', async function () {
  const visible = await page.isVisible('text=Space Filter');
  assert.strictEqual(visible, true, 'Not on main page after login');

  // Optional: saving storage state can cause file write contention in parallel.
  // If you need it, save per-username file instead of a single shared file:
  // const userSafe = (this.credentials.username as string).replace(/[^a-z0-9]/gi, '_');
  // await context.storageState({ path: path.join(process.cwd(), `state_${userSafe}.json`) });

  await browser.close();
});
