const { chromium } = require('playwright');
const { expect } = require('chai');

describe('GroupGate Headless Browser E2E Journeys', function () {
  this.timeout(60000);
  let browser, context, page;
  const consoleErrors = [];
  const baseUrl = 'http://127.0.0.1:3000';
  const ts = Date.now();
  const alice = { username: 'Alice_' + ts, email: 'alice_' + ts + '@test.com', password: 'Password123!' };
  const bob = { username: 'Bob_' + ts, email: 'bob_' + ts + '@test.com', password: 'Password123!' };
  const groupName = 'Group_' + ts;

  async function registerUser(p, user) {
    await p.goto(baseUrl + '/sign_up', { waitUntil: 'networkidle' });
    await p.locator('#signupEmail').fill(user.email);
    await p.locator('#signupUsername').fill(user.username);
    await p.locator('#signupPassword').fill(user.password);
    await p.locator('#signupConfirmPassword').fill(user.password);
    await p.locator('form button').first().click();
    await p.waitForURL('**/myProfile', { timeout: 10000 });
  }

  before(async function () {
    browser = await chromium.launch({ headless: true });
    context = await browser.newContext();
    page = await context.newPage();
    page.on('pageerror', err => consoleErrors.push('PAGEERROR: ' + err.message));
    page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push('CONSOLE: ' + msg.text()); });
  });

  after(async function () { if (browser) await browser.close(); });

  it('Journey 1: Alice signs up and sees authenticated NavBar immediately', async function () {
    await registerUser(page, alice);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).to.include('Groups');
    expect(bodyText).to.include('Other Users');
    expect(consoleErrors).to.deep.equal([]);
  });

  it('Journey 2: Alice creates a Group with Admin rights', async function () {
    await page.goto(baseUrl + '/groups', { waitUntil: 'networkidle' });
    await page.locator('button#add').first().click();
    const modal = page.locator('.ui.modal.visible');
    await modal.waitFor({ state: 'visible', timeout: 5000 });
    await modal.locator('input').first().fill(groupName);
    await modal.locator('.ui.selection.dropdown').first().click();
    await page.getByRole('option', { name: 'Open' }).click();
    await modal.locator('textarea').first().fill('Initial group description');
    await modal.getByRole('button', { name: /save/i }).click();
    await modal.waitFor({ state: 'hidden', timeout: 5000 });
    const card = page.locator('.ui.card').filter({ hasText: groupName }).first();
    await card.waitFor({ state: 'visible', timeout: 5000 });
    expect(await card.innerText()).to.include(alice.username);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('Journey 3: Bob registers, Alice invites Bob, Bob accepts and sees Group once', async function () {
    const bobContext = await browser.newContext();
    const bobPage = await bobContext.newPage();
    await registerUser(bobPage, bob);

    await page.goto(baseUrl + '/otherUsers', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const bobCard = page.locator('.ui.card').filter({ hasText: bob.username }).first();
    try {
      await bobCard.waitFor({ state: 'visible', timeout: 5000 });
    } catch (e) {
      throw new Error('Bob not found on /otherUsers. Page text:\n' + (await page.locator('body').innerText()));
    }
    await bobCard.getByRole('button', { name: /invite/i }).click();

    const inviteModal = page.locator('.ui.modal.visible');
    await inviteModal.waitFor({ state: 'visible', timeout: 5000 });
    const dd = inviteModal.locator('.ui.selection.dropdown').first();
    if ((await dd.count()) > 0) {
      await dd.click();
      await page.getByRole('option').first().click();
    }
    await inviteModal.getByRole('button', { name: /send|invite|save/i }).first().click();
    const closeBtn = page.locator('.ui.modal.visible').getByRole('button', { name: /close/i });
    if ((await closeBtn.count()) > 0) await closeBtn.first().click();
    await page.locator('.ui.modal.visible').waitFor({ state: 'hidden', timeout: 5000 });

    await page.goto(baseUrl + '/invitations', { waitUntil: 'networkidle' });
    expect(await page.locator('body').innerText()).to.include(bob.username);

    await bobPage.goto(baseUrl + '/invitations', { waitUntil: 'networkidle' });
    await bobPage.getByRole('button', { name: /accept/i }).first().click();
    await bobPage.waitForTimeout(1000);

    await bobPage.goto(baseUrl + '/groups', { waitUntil: 'networkidle' });
    const bobGroupCards = bobPage.locator('.ui.card').filter({ hasText: groupName });
    expect(await bobGroupCards.count()).to.equal(1);
    expect(await bobGroupCards.first().innerText()).to.include(alice.username);
    await bobContext.close();
    expect(consoleErrors).to.deep.equal([]);
  });
});
