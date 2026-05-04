const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const DirectoryPage = require('../pages/DirectoryPage');
const PimPage = require('../pages/PimPage');
const { directoryData } = require('../data/directoryData');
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

    console.log('Registros que indica la UI:', expectedCount);
    console.log('Tarjetas visibles en pantalla:', visibleCards);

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

  test('Buscar empleado recién creado en Directory', async ({ page }) => {
    const pimPage = new PimPage(page);

    const employee = await createEmployee(pimPage);

    await directoryPage.openFromMenu();

    await directoryPage.searchDirectory({
      name: employee.fullName
    });

    const cards = await directoryPage.resultCards.allTextContents();

    console.log('Empleado creado:', employee.fullName);
    console.log('Resultados encontrados:', cards);

    expect(cards.length).toBeGreaterThan(0);

    const found = cards.some(card =>
      card.toLowerCase().includes(employee.fullName.toLowerCase())
    );

    expect(found).toBeTruthy();
  });
});