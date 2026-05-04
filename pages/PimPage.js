const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class PimPage extends BasePage {
  constructor(page) {
    super(page);

    this.pimMenu = page.getByRole('link', { name: 'PIM' });

    this.pimTitle = page.locator('h6');
    this.employeeNameLabel = page.getByText('Employee Name', { exact: true });
    this.employeeIdLabel = page.getByText('Employee Id', { exact: true });

    this.employeeNameInput = page.locator('input[placeholder="Type for hints..."]').first();

    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });

    this.addButton = page.getByRole('button', { name: 'Add' });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.saveButton = page.getByRole('button', { name: 'Save' });

    this.employeeRows = page.locator('.oxd-table-card');
  }

  async openFromMenu() {
    await expect(this.pimMenu).toBeVisible();
    await this.pimMenu.click();
    await this.validatePimPageLoaded();
  }

  async validatePimPageLoaded() {
    await expect(this.page).toHaveURL(/pim/);
    await expect(this.pimTitle).toHaveText('PIM');
  }

  async validatePimMainElements() {
    await expect(this.employeeNameLabel).toBeVisible();
    await expect(this.employeeIdLabel).toBeVisible();
    await expect(this.searchButton).toBeVisible();
    await expect(this.resetButton).toBeVisible();
  }

  async clickAddEmployee() {
    await expect(this.addButton).toBeVisible();
    await this.addButton.click();
  }

  async createEmployee(firstName, middleName, lastName) {
    await expect(this.firstNameInput).toBeVisible();

    await this.firstNameInput.fill(firstName);
    await this.middleNameInput.fill(middleName);
    await this.lastNameInput.fill(lastName);

    await this.saveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async searchEmployeeByName(name) {
    await expect(this.employeeNameInput).toBeVisible();
    await this.employeeNameInput.fill(name);

    const option = this.page.getByRole('option').first();
    await expect(option).toBeVisible();
    await option.click();

    await this.searchButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = PimPage;