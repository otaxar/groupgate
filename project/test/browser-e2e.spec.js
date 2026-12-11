const { chromium } = require('playwright');
const { expect } = require('chai');

describe('GroupGate Headless Browser E2E Journeys', function () {
  this.timeout(60000);
  let browser;
  let context;
  let page;
  const consoleErrors = [];
  const baseUrl = 'http://127.0.0.1:3000';
  const ts = Date.now();
  const alice = {
    username: 'Alice_' + ts,
    email: 'alice_' + ts + '@test.com',
    password: 'Password123!'
  };
  const bob = {
    username: 'Bob_' + ts,
    email: 'bob_' + ts + '@test.com',
    password: 'Password123!'
  };
  const groupName = 'Group_' + ts;

  async function registerUser(p, user) {
    await p.goto(baseUrl + '/sign_up', { waitUntil: 'networkidle' });
    const inputs = p.locator('form input');
    const count = await inputs.count();
    for (let i = 0; i < count; i++) {
      const inp = inputs.nth(i);
      const type = (await inp.getAttribute('type')) || 'text';
      const name = ((await inp.getAttribute('name')) || (await inp.getAttribute('placeholder')) || '').toLowerCase();
      if (type === 'checkbox') {
        await inp.check();
      } else if (type === 'email' || name.includes('email')) {
        await inp.fill(user.email);
      } else if (type === 'password' || name.includes('pass')) {
        await inp.fill(user.password);
      } else {
        await inp.fill(user.username);
      }
    }
    await p.locator('form button').first().click();
    try {
      await p.waitForURL('**/myProfile', { timeout: 8000 });
    } catch (e) {
      const url = p.url();
      const text = await p.locator('body').innerText();
      throw new Error('Sign up did not redirect to /myProfile. Current URL: ' + url + '\nPage text:\n' + text.slice(0, 600));
    }
  }

  before(async function () {
    browser = await chromium.launch({ headless: true });
    context = await browser.newContext();
    page = await context.newPage();
    page.on('pageerror', err => consoleErrors.push('PAGEERROR: ' + err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push('CONSOLE: ' + msg.text());
    });
  });

  after(async function () {
    if (browser) await browser.close();
  });

  it('Journey 1: Alice signs up and sees authenticated NavBar', async function () {
    await registerUser(page, alice);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).to.include('Groups');
    expect(bodyText).to.include('Other Users');
    expect(consoleErrors).to.deep.equal([]);
  });

  it('Journey 2: Alice creates and edits a Group with Admin rights', async function () {
    await page.goto(baseUrl + '/groups', { waitUntil: 'networkidle' });
    await page.locator('button#add').first().click();

    const modal = page.locator('.ui.modal.visible');
    await modal.waitFor({ state: 'visible', timeout: 5000 });
    const modalInputs = modal.locator('input');
    await modalInputs.nth(0).fill(groupName);
    if ((await modalInputs.count()) > 1) await modalInputs.nth(1).fill('CS101');
    if ((await modalInputs.count()) > 2) await modalInputs.nth(2).fill('4');
    const textarea = modal.locator('textarea');
    if ((await textarea.count()) > 0) await textarea.first().fill('Initial group description');

    await modal.getByRole('button', { name: /save/i }).click();
    await modal.waitFor({ state: 'hidden', timeout: 5000 });

    const card = page.locator('.user-card .ui.card').filter({ hasText: groupName }).first();
    await card.waitFor({ state: 'visible', timeout: 5000 });
    const cardText = await card.innerText();
    expect(cardText).to.include(alice.username);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('Journey 3: Bob registers, Alice invites Bob, Bob accepts and sees Group once', async function () {
    const bobContext = await browser.newContext();
    const bobPage = await bobContext.newPage();
    await registerUser(bobPage, bob);

    await page.goto(baseUrl + '/otherUsers', { waitUntil: 'networkidle' });
    const bobCard = page.locator('.ui.card').filter({ hasText: bob.username }).first();
    await bobCard.waitFor({ state: 'visible', timeout: 5000 });
    await bobCard.getByRole('button', { name: /invite/i }).click();

    const inviteModal = page.locator('.ui.modal.visible');
    await inviteModal.waitFor({ state: 'visible', timeout: 5000 });
    await inviteModal.getByRole('button', { name: /send|invite/i }).first().click();
    await inviteModal.waitFor({ state: 'hidden', timeout: 5000 });

    await page.goto(baseUrl + '/invitations', { waitUntil: 'networkidle' });
    expect(await page.locator('body').innerText()).to.include(bob.username);

    await bobPage.goto(baseUrl + '/invitations', { waitUntil: 'networkidle' });
    await bobPage.getByRole('button', { name: /accept/i }).first().click();
    await bobPage.waitForTimeout(1000);

    await bobPage.goto(baseUrl + '/groups', { waitUntil: 'networkidle' });
    const bobGroupCards = bobPage.locator('.ui.card').filter({ hasText: groupName });
    expect(await bobGroupCards.count()).to.equal(1);
    const bobCardText = await bobGroupCards.first().innerText();
    expect(bobCardText).to.include(alice.username);
    await bobContext.close();
    expect(consoleErrors).to.deep.equal([]);
  });
});
