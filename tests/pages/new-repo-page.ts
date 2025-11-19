import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class NewRepoPage extends BasePage {
    readonly newRepoButton: Locator;
    readonly repositoryNameInput: Locator;
    readonly repositoryDescriptionInput: Locator;
    readonly addReadmeCheckbox: Locator;
    readonly createRepositoryButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.newRepoButton = page.getByRole('link', { name: 'New', exact: true });
        this.repositoryNameInput = page.getByLabel('Repository name');
        this.repositoryDescriptionInput = page.getByLabel('Description');
        this.addReadmeCheckbox = page.getByLabel('Add a README file');
        this.createRepositoryButton = page.getByRole('button', { name: 'Create repository' });
        this.successMessage = page.locator('[data-testid="repository-name-header"]');
    }

    async navigateToNewRepo(): Promise<void> {
        await this.newRepoButton.click();
        await expect(this.page).toHaveTitle(/Create a New Repository/);
    }

    async fillRepositoryDetails(name: string, description: string = ''): Promise<void> {
        await this.repositoryNameInput.fill(name);

        if (description) {
            await this.repositoryDescriptionInput.fill(description);
        }

        await this.addReadmeCheckbox.check();
    }

    async createRepository(): Promise<void> {
        await this.createRepositoryButton.click();
        await this.page.waitForURL(/\/[\w-]+\/[\w-]+$/);
    }

    async verifyRepositoryCreated(repoName: string): Promise<void> {
        await expect(this.successMessage).toContainText(repoName);
        await expect(this.page.getByText('README.md')).toBeVisible();
    }
}