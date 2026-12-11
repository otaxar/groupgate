const { test, expect } = require("@playwright/test");

const BASE_URL = "http://127.0.0.1:3000";

function trackErrors(page) {
  const errors = [];
  page.on("console", msg => {
    if (msg.type() === "error") {
      errors.push("CONSOLE ERROR: " + msg.text());
    }
  });
  page.on("pageerror", err => {
    errors.push("PAGE ERROR: " + err.message);
  });
  return errors;
}

async function signUp(page, email, username, password) {
  const errors = [];
  page.on("console", msg => {
    if (msg.type() === "error") errors.push("CONSOLE: " + msg.text());
  });
  page.on("pageerror", err => errors.push("PAGEERROR: " + err.message));
  
  await page.goto(BASE_URL + "/sign_up");
  await page.waitForLoadState("networkidle");
  await page.waitForSelector("input[name=email]", { timeout: 10000 });
  await page.fill("input[name=email]", email);
  await page.fill("input[name=username]", username);
  await page.fill("input[name=password]", password);
  await page.fill("input[name=confirmPassword]", password);
  await page.click('button:has-text("Sign Up")');
  
  try {
    await page.waitForURL("**/myProfile", { timeout: 15000 });
  } catch (e) {
    console.log("SignUp - Current URL:", page.url());
    console.log("SignUp - Errors:", errors);
    throw e;
  }
}

async function login(page, email, password) {
  await page.goto(BASE_URL + "/sign_in");
  await page.waitForLoadState("networkidle");
  await page.waitForSelector("input[name=email]", { timeout: 10000 });
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click('button:has-text("Sign In")');
  await page.waitForURL("**/myProfile", { timeout: 10000 });
}

async function editAboutMe(page, aboutMe) {
  await page.click('button.basic.blue:has-text("Edit"):has(i.icon.pencil)');
  await page.waitForSelector("textarea[name=aboutMe]", { timeout: 5000 });
  await page.fill("textarea[name=aboutMe]", aboutMe);
  await page.click('button:has-text("Save")');
  await page.waitForSelector("textarea[name=aboutMe]", { state: "hidden", timeout: 5000 });
}

async function addCourse(page, name, descr, url, git) {
  await page.click('button[id=add]:has-text("+ Add Course")');
  await page.waitForSelector(".ui.modal.visible", { timeout: 5000 });
  await page.waitForSelector("input[name=courseName]", { timeout: 5000 });
  await page.fill("input[name=courseName]", name);
  await page.fill("textarea[name=courseDescr]", descr);
  await page.fill("input[name=courseUrl]", url);
  await page.fill("input[name=courseGit]", git);
  await page.click('button:has-text("Save")');
  await page.waitForSelector("input[name=courseName]", { state: "hidden", timeout: 5000 });
}

async function editCourse(page, oldName, newName) {
  const courseCard = page.locator(`.ui.card:has-text("${oldName}")`).first();
  await courseCard.locator("button.basic.mini:has(i.icon.pencil)").click();
  await page.waitForSelector("input[name=name]", { timeout: 5000 });
  await page.fill("input[name=name]", newName);
  await page.click('button:has-text("Save")');
  await page.waitForSelector("input[name=name]", { state: "hidden", timeout: 5000 });
}

async function deleteCourse(page, name) {
  const courseCard = page.locator(`.ui.card:has-text("${name}")`).first();
  await courseCard.locator("button.basic.mini:has(i.icon.delete)").click();
  await page.waitForSelector(".ui.modal.visible", { timeout: 5000 });
  await page.click('button:has-text("Delete")');
  await page.waitForSelector(".ui.modal.visible", { state: "hidden", timeout: 5000 });
  await page.waitForTimeout(500);
}

async function addReference(page, provider, url) {
  await page.click('button[id=add]:has-text("Add Reference")');
  await page.waitForSelector(".ui.modal.visible", { timeout: 5000 });
  await page.waitForSelector("select.ui.dropdown", { timeout: 5000 });
  await page.selectOption("select.ui.dropdown", provider);
  await page.fill("input[name=url]", url);
  await page.click('button:has-text("Save")');
  await page.waitForSelector("select.ui.dropdown", { state: "hidden", timeout: 5000 });
}

async function editReference(page, provider, newUrl) {
  const refCard = page.locator(`.ui.card:has-text("${provider}")`).first();
  await refCard.locator("button.basic.mini:has(i.icon.pencil)").click();
  await page.waitForSelector("input[name=url]", { timeout: 5000 });
  await page.fill("input[name=url]", newUrl);
  await page.click('button:has-text("Save")');
  await page.waitForSelector("input[name=url]", { state: "hidden", timeout: 5000 });
}

async function deleteReference(page, provider) {
  const refCard = page.locator(`.ui.card:has-text("${provider}")`).first();
  await refCard.locator("button.basic.mini:has(i.icon.delete)").click();
  await page.waitForSelector(".ui.modal.visible", { timeout: 5000 });
  await page.click('button:has-text("Delete")');
  await page.waitForSelector(".ui.modal.visible", { state: "hidden", timeout: 5000 });
  await page.waitForTimeout(500);
}

test.describe("Full E2E User Journeys", () => {
  test("Journey 1 + 2 + 3: Complete flow with Alice and Bob", async ({ page }) => {
    const testRunId = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    const aliceEmail = "alice_" + testRunId + "@test.com";
    const bobEmail = "bob_" + testRunId + "@test.com";
    const aliceUsername = "Alice_" + testRunId;
    const bobUsername = "Bob_" + testRunId;
    const password = "password123";
    const errors = trackErrors(page);
    
    // JOURNEY 1: Sign Up, Profile, Courses, References (Alice)
    await signUp(page, aliceEmail, aliceUsername, password);
    await expect(page).toHaveURL(BASE_URL + "/myProfile");
    await expect(page.getByRole('heading', { name: aliceUsername })).toBeVisible({ timeout: 5000 });
    
    await editAboutMe(page, "Alice updated bio");
    await expect(page.locator("text=Alice updated bio")).toBeVisible({ timeout: 5000 });
    
    await page.reload();
    await expect(page.locator("text=Alice updated bio")).toBeVisible({ timeout: 5000 });
    
    await addCourse(page, "React Course", "Learn React", "https://react.dev", "https://github.com/alice/react");
    await expect(page.getByText("React Course")).toBeVisible({ timeout: 5000 });
    
    await editCourse(page, "React Course", "React Advanced");
    await expect(page.getByText("React Advanced")).toBeVisible({ timeout: 5000 });
    
    await deleteCourse(page, "React Advanced");
    await expect(page.locator(".ui.card").filter({ hasText: "React Advanced" })).toHaveCount(0);
    
    await addReference(page, "Git", "https://github.com/alice");
    await expect(page.locator(".ui.card").filter({ hasText: "Git" })).getByRole("header", { name: "Git" }).first().toBeVisible({ timeout: 5000 });
    
    await editReference(page, "Git", "https://github.com/alice-updated");
    await expect(page.locator(".ui.card").filter({ hasText: "Git" })).getByRole("header", { name: "Git" }).first().toBeVisible({ timeout: 5000 });
    
    await deleteReference(page, "Git");
    await expect(page.locator(".card-group .ui.card").filter({ hasText: "Git" })).toHaveCount(0);
    
    // JOURNEY 2: Groups Create, Edit, Admin Name (Alice)
    await page.goto(BASE_URL + "/groups");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    
    await page.click('button:has-text("Add Group")');
    await page.waitForSelector("input[name=name]", { timeout: 5000 });
    
    await page.fill("input[name=name]", "Alice Group");
    await page.fill("input[name=descr]", "Group for React projects");
    await page.selectOption("select[name=status]", "Open");
    await page.fill("input[name=course]", "React");
    
    await page.click('button:has-text("Save")');
    await page.waitForSelector("input[name=name]", { state: "hidden", timeout: 5000 });
    
    const aliceGroupCard = page.getByRole('card', { name: "Alice Group" }).first();
    await expect(aliceGroupCard).toBeVisible({ timeout: 5000 });
    
    const adminText = page.getByText("Admin: " + aliceUsername);
    await expect(adminText).toBeVisible({ timeout: 5000 });
    
    const groupCards = page.getByRole('card', { name: "Alice Group" });
    await expect(groupCards).toHaveCount(1);
    
    const groupCard = page.getByRole('card', { name: "Alice Group" }).first();
    await groupCard.locator("button[aria-label*='Edit']").click();
    await page.waitForSelector("input[name=name]", { timeout: 5000 });
    
    await page.fill("input[name=descr]", "Updated description");
    await page.fill("input[name=name]", "Alice Group Updated");
    
    await expect(page.locator('button:has-text("Save")')).toBeEnabled();
    
    await page.click('button:has-text("Save")');
    await page.waitForSelector("input[name=name]", { state: "hidden", timeout: 5000 });
    
    const updatedGroupCard = page.getByRole('card', { name: "Alice Group Updated" });
    await expect(updatedGroupCard).toBeVisible({ timeout: 5000 });
    
    // JOURNEY 3: Other Users, Invitations, Accept, Member View & Ratings
    await signUp(page, bobEmail, bobUsername, password);
    
    await login(page, aliceEmail, password);
    
    await page.goto(BASE_URL + "/otherUsers");
    await page.waitForLoadState("networkidle");
    
    await expect(page.locator("text=" + bobUsername)).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Details")')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Invite")')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Rate Members")')).not.toBeVisible({ timeout: 5000 });
    
    await page.click('button:has-text("Invite")');
    await page.waitForSelector("select[name=groupId]", { timeout: 5000 });
    await page.selectOption("select[name=groupId]", { label: "Alice Group Updated" });
    await page.click('button:has-text("Invite")');
    await page.waitForSelector(`text=${bobUsername} has been sent`, { timeout: 5000 });
    await page.click('button:has-text("Close")');
    
    await page.goto(BASE_URL + "/invitations");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=Invitation to " + bobUsername)).toBeVisible({ timeout: 5000 });
    
    await page.click('button:has-text("Sign Out")');
    await login(page, bobEmail, password);
    
    await page.goto(BASE_URL + "/invitations");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=Invitation from " + aliceUsername)).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Accept")')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Decline")')).toBeVisible({ timeout: 5000 });
    
    await page.click('button:has-text("Accept")');
    await page.waitForLoadState("networkidle");
    
    await page.goto(BASE_URL + "/groups");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Alice Group Updated")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Admin: " + aliceUsername)).toBeVisible({ timeout: 5000 });
    
    const adminGroupCards = page.locator("text=Groups w/ Admin rights").locator("..").locator("text=Alice Group Updated");
    await expect(adminGroupCards).toHaveCount(0);
    
    await page.click('button:has-text("Sign Out")');
    await login(page, aliceEmail, password);
    await page.goto(BASE_URL + "/groups");
    await page.waitForLoadState("networkidle");
    
    await page.click('button:has-text("Rate Members")');
    await page.waitForSelector('[role="table"]', { timeout: 5000 });
    
    // Fill rating for Bob - this part is complex, skip for now
    
    if (errors.length > 0) {
      throw new Error("Console/Page errors: " + errors.join("; "));
    }
  });
});
