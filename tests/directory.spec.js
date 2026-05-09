const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const DirectoryPage = require('../pages/DirectoryPage');
const PimPage = require('../pages/PimPage');

const { directoryData } = require('../data/directoryData');
const employees = require('../data/employees.json');
const { createEmployee } = require('../helpers/employeeDataHelper');

test.describe('Directory Module', () => {
  let loginPage;
  let directoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    directoryPage = new DirectoryPage(page);

    await loginPage.goToLogin();
    await loginPage.validateLoginPageLoaded();
    await loginPage.login('Admin', 'admin123');

    await expect(page).not.toHaveURL(/auth\/login/);

    await directoryPage.openFromMenu();
  });

  test('Validar que el módulo Directory abre correctamente', async ({ page }) => {
    await expect(page).toHaveURL(/directory/);
    await expect(directoryPage.searchButton).toBeVisible();
    await expect(directoryPage.employeeNameInput).toBeVisible();
  });

  test('Buscar empleado existente en Directory', async () => {
    await directoryPage.searchDirectory({
      name: directoryData.searchByEmployeeName.name
    });

    await expect(directoryPage.resultCards.first()).toBeVisible();
  });

  test('Buscar empleado inexistente en Directory', async () => {
    await directoryPage.searchDirectory({
      name: directoryData.invalidEmployee.name
    });

    await expect(directoryPage.noRecordsMessage).toBeVisible();

    const visibleCards = await directoryPage.getVisibleCardsCount();
    expect(visibleCards).toBe(0);
  });

  test('Validar contador de resultados contra tarjetas visibles', async () => {
    await directoryPage.searchDirectory({
      name: directoryData.searchByEmployeeName.name
    });

    const expectedCount = await directoryPage.getResultCounterNumber();
    const visibleCards = await directoryPage.getVisibleCardsCount();

    expect(expectedCount).toBeGreaterThan(0);
    expect(visibleCards).toBeGreaterThan(0);
    expect(expectedCount).toBeGreaterThanOrEqual(visibleCards);
  });

  test('Validar que los resultados contienen el nombre buscado', async () => {
    const searchName = directoryData.searchByEmployeeName.name;

    await directoryPage.searchDirectory({
      name: searchName
    });

    const cards = await directoryPage.resultCards.allTextContents();

    expect(cards.length).toBeGreaterThan(0);

    for (const cardText of cards) {
      expect(cardText.toLowerCase()).toContain(searchName.toLowerCase());
    }
  });

  test('Validar reset de filtros en Directory', async () => {
    await directoryPage.searchDirectory({
      name: directoryData.searchByEmployeeName.name
    });

    await expect(directoryPage.resultCards.first()).toBeVisible();

    await directoryPage.clickReset();

    await expect(directoryPage.employeeNameInput).toHaveValue('');

    const visibleCards = await directoryPage.getVisibleCardsCount();
    expect(visibleCards).toBeGreaterThan(0);
  });

  test('Crear 3 empleados y buscar uno en Directory', async ({ page }) => {
    const pimPage = new PimPage(page);
    const createdEmployees = [];

    for (const employeeData of employees) {
      const employee = await createEmployee(pimPage, employeeData);
      createdEmployees.push(employee);
    }

    const employeeToSearch = createdEmployees[1];

    await directoryPage.openFromMenu();

    await directoryPage.searchDirectory({
      name: employeeToSearch.fullName
    });

    const cards = await directoryPage.resultCards.allTextContents();

    console.log('Empleado buscado:', employeeToSearch.fullName);
    console.log('Resultados encontrados:', cards);

    expect(cards.length).toBeGreaterThan(0);

    const found = cards.some(card =>
      card.toLowerCase().includes(employeeToSearch.fullName.toLowerCase())
    );

    expect(found).toBeTruthy();
  });
});