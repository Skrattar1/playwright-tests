import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class LoginPage extends BasePage {
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly signInButton: Locator;

    constructor(page: Page) {
        super(page);
        this.usernameInput = page.getByLabel('Username or email address');
        this.passwordInput = page.getByLabel('Password');
        this.signInButton = page.getByRole('button', { name: 'Sign in' });
    }

    async navigateToLogin(): Promise<void> {
        await this.page.goto('/login');
        await expect(this.page).toHaveTitle(/Sign in to GitHub/);
    }

    async login(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.signInButton.click();

        // Wait for navigation after login
        await this.page.waitForURL('https://github.com/');
    }

    async verifyLoginSuccess(): Promise<void> {
        await expect(this.page.locator('[data-test-selector="user-avatar"]').first()).toBeVisible();
    }
}