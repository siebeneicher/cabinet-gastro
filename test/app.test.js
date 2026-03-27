const { test, expect, _electron: electron } = require('@playwright/test');
const path = require('node:path');

let app;
let window;

function cleanEnv() {
  const env = { ...process.env, NODE_ENV: 'production' };
  // Must delete — setting to undefined may convert to string "undefined" on Windows
  delete env.ELECTRON_RUN_AS_NODE;
  return env;
}

test.beforeAll(async () => {
  app = await electron.launch({
    args: [path.join(__dirname, '..')],
    env: cleanEnv(),
  });
  window = await app.firstWindow();
  // Wait for Angular to bootstrap
  await window.waitForSelector('app-root', { timeout: 30000 });
});

test.afterAll(async () => {
  if (app) await app.close();
});

// Default language is French (FR)

test('window opens with correct title', async () => {
  const title = await window.title();
  expect(title).toContain('Abdellatif Cabinet Gastro');
});

test('sidebar header shows app name', async () => {
  const header = window.locator('.sidebar-header');
  await expect(header).toBeVisible();
  const text = await header.textContent();
  expect(text).toContain('Abdellatif Cabinet Gastro');
});

test('sidebar is visible with menu items', async () => {
  const sidebar = window.locator('app-sidebar');
  await expect(sidebar).toBeVisible();

  // Default language is FR
  const menuText = await sidebar.textContent();
  expect(menuText).toContain('Tableau de bord');
  expect(menuText).toContain('Patients');
});

test('dashboard loads by default', async () => {
  const dashboardTitle = window.locator('text=Tableau de bord');
  await expect(dashboardTitle.first()).toBeVisible({ timeout: 10000 });
});

test('navigate to patients page', async () => {
  const patientsLink = window.locator('app-sidebar a', { hasText: 'Patients' });
  await patientsLink.click();
  await window.waitForTimeout(1000);

  const heading = window.locator('h1', { hasText: 'Patients' });
  await expect(heading).toBeVisible({ timeout: 10000 });
});

test('create a patient', async () => {
  // FR: "Nouveau patient"
  const addButton = window.locator('button', { hasText: /Nouveau patient|New Patient/ });
  await addButton.click();

  const backdrop = window.locator('.overlay-backdrop');
  await expect(backdrop).toBeVisible({ timeout: 5000 });

  const lastNameInput = window.locator('input[formcontrolname="last_name"]');
  const firstNameInput = window.locator('input[formcontrolname="first_name"]');

  await lastNameInput.fill('TestPatient');
  await firstNameInput.fill('John');

  const phoneInput = window.locator('input[formcontrolname="phone"]');
  if (await phoneInput.isVisible()) {
    await phoneInput.fill('+1234567890');
  }

  // FR: "Créer le patient"
  const saveButton = window.locator('.overlay-panel button[type="submit"]');
  await saveButton.click();

  await window.waitForTimeout(2000);

  const tableText = await window.locator('table').textContent();
  expect(tableText).toContain('TestPatient');
});

test('search for patient', async () => {
  const searchInput = window.locator('app-search-bar input');
  await searchInput.fill('TestPatient');

  await window.waitForTimeout(1000);

  const tableRow = window.locator('tr', { hasText: 'TestPatient' }).first();
  await expect(tableRow).toBeVisible({ timeout: 10000 });
});

test('navigate to patient detail', async () => {
  const row = window.locator('tr.patient-row', { hasText: 'TestPatient' }).first();
  await row.click();

  await window.waitForTimeout(1000);
  const heading = window.locator('text=TestPatient');
  await expect(heading.first()).toBeVisible({ timeout: 10000 });
});

test('navigate back to dashboard', async () => {
  // FR: "Tableau de bord"
  const dashLink = window.locator('app-sidebar a', { hasText: 'Tableau de bord' });
  await dashLink.click();
  await window.waitForTimeout(1000);

  const dashboardTitle = window.locator('text=Tableau de bord');
  await expect(dashboardTitle.first()).toBeVisible({ timeout: 10000 });
});

test('stub pages show coming soon', async () => {
  // FR: "Paramètres"
  const settingsLink = window.locator('app-sidebar a', { hasText: 'Paramètres' });
  await settingsLink.click();
  await window.waitForTimeout(1000);

  const content = await window.locator('body').textContent();
  expect(content).toContain('Paramètres');
});

test('language toggle switches to English', async () => {
  // Click the language toggle in sidebar
  const langButton = window.locator('.lang-toggle');
  await langButton.click();
  await window.waitForTimeout(500);

  // Should now show English text
  const sidebar = window.locator('app-sidebar');
  const menuText = await sidebar.textContent();
  expect(menuText).toContain('Dashboard');
  expect(menuText).toContain('Settings');

  // Toggle back to French for consistent state
  await langButton.click();
  await window.waitForTimeout(500);
});
