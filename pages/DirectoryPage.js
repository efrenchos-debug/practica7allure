const { expect } = require('@playwright/test');

class DirectoryPage {
  constructor(page) {
    this.page = page;

    // Locators
    this.employeeNameInput = page.locator('input[placeholder="Type for hints..."]').first();
    this.jobTitleSelect = page.locator('(//div[contains(@class,"oxd-select-text")])[1]');
    this.locationSelect = page.locator('(//div[contains(@class,"oxd-select-text")])[2]');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });

    this.resultCards = page.locator('.orangehrm-directory-card');
    this.resultCounter = page.locator('.orangehrm-horizontal-padding span');
    this.noRecordsMessage = page.getByText('No Records Found');

    this.directoryMenu = page.getByRole('link', { name: 'Directory' });
  }

  async openFromMenu() {
    await expect(this.directoryMenu).toBeVisible();
    await this.directoryMenu.click();
    await expect(this.searchButton).toBeVisible();
  }

async fillEmployeeName(name) {
  await expect(this.employeeNameInput).toBeVisible();
  await this.employeeNameInput.click();
  await this.employeeNameInput.clear();
  // Escribe más parecido a una persona
  await this.employeeNameInput.pressSequentially(name, { delay: 100 });
  const option = this.page.getByRole('option').filter({ hasText: name }).first();
  await expect(option).toBeVisible({ timeout: 10000 });
  await option.click();
  await expect(this.employeeNameInput).toHaveValue(name);
}

  async selectDropdownOption(dropdown, optionText) {
    await expect(dropdown).toBeVisible();
    await dropdown.click();
    await this.page.getByRole('option', { name: optionText }).click();
  }

  async selectJobTitle(jobTitle) {
    await this.selectDropdownOption(this.jobTitleSelect, jobTitle);
  }

  async selectLocation(location) {
    await this.selectDropdownOption(this.locationSelect, location);
  }

  async clickSearch() {
  await expect(this.searchButton).toBeVisible();
  await expect(this.searchButton).toBeEnabled();

  await this.searchButton.click();

  await Promise.race([
    this.resultCards.first().waitFor({ state: 'visible', timeout: 10000 }),
    this.noRecordsMessage.waitFor({ state: 'visible', timeout: 10000 })
  ]);
}

  async clickReset() {
    await expect(this.resetButton).toBeVisible();
    await this.resetButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async searchDirectory({ name, jobTitle, location }) {
    if (name) await this.fillEmployeeName(name);
    if (jobTitle) await this.selectJobTitle(jobTitle);
    if (location) await this.selectLocation(location);

    await this.clickSearch();
  }

  // 🔽 Scroll hasta cargar todos los resultados
async scrollToLoadAllDirectoryCards() {
  let lastHeight = 0;

  while (true) {
    const newHeight = await this.page.evaluate(() => document.body.scrollHeight);

    if (newHeight === lastHeight) break;

    lastHeight = newHeight;

    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(800);
  }
}

  async getResultCounterNumber() {
    await expect(this.resultCounter).toBeVisible();

    const text = await this.resultCounter.innerText();
    const match = text.match(/\d+/);

    return match ? Number(match[0]) : 0;
  }

  async getVisibleCardsCount() {
    if (await this.noRecordsMessage.isVisible()) {
      return 0;
    }

    await this.scrollToLoadAllDirectoryCards();

    return await this.resultCards.count();
  }
}

module.exports = DirectoryPage;