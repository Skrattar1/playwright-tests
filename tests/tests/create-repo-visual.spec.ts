import { test, expect, Page, Browser, APIRequestContext } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { NewRepoPage } from '../pages/new-repo-page';
import { GitHubApiMocks } from '../api-mocks/github-api-mocks';
import { TestData } from '../utils/test-data';

test.describe('GitHub Repository Creation with Visual Tests', () => {
    let loginPage: LoginPage;
    let newRepoPage: NewRepoPage;
    let apiMocks: GitHubApiMocks;
    let page: Page;

    test.beforeEach(async ({ browser, request }: { browser: Browser; request: APIRequestContext }) => {
        // Create new context for each test
        const context = await browser.newContext();
        page = await context.newPage();

        loginPage = new LoginPage(page);
        newRepoPage = new NewRepoPage(page);
        apiMocks = new GitHubApiMocks(request);

        // Setup API mocks
        await apiMocks.mockRateLimitCheck(page);
        await apiMocks.mockUserRepositoriesList(page);
    });

    test('should create new repository with visual verification @visual @api', async () => {
        // Step 1: Navigate to login page and verify UI
        await loginPage.navigateToLogin();

        // Visual test: Verify login page appearance
        await expect(page).toHaveScreenshot('github-login-page.png', {
            mask: [page.locator('input[type="password"]')], // Mask sensitive data
            maxDiffPixels: 50
        });

        // Step 2: Perform login
        await loginPage.login(
            TestData.users.valid.username,
            TestData.users.valid.password
        );

        // Verify successful login with visual check
        await loginPage.verifyLoginSuccess();
        await expect(page.locator('nav')).toHaveScreenshot('github-navbar-after-login.png');

        // Step 3: Mock repository creation API
        await apiMocks.mockCreateRepositoryResponse(page, TestData.repositories.valid.name);

        // Step 4: Navigate to new repository page
        await newRepoPage.navigateToNewRepo();

        // Visual test: Verify new repo form
        await expect(page.locator('.new-repo-container')).toHaveScreenshot('new-repository-form.png');

        // Step 5: Fill repository details
        await newRepoPage.fillRepositoryDetails(
            TestData.repositories.valid.name,
            TestData.repositories.valid.description
        );

        // Step 6: Create repository
        await newRepoPage.createRepository();

        // Step 7: Verify repository creation
        await newRepoPage.verifyRepositoryCreated(TestData.repositories.valid.name);

        // Final visual test: Verify repository page
        await expect(page).toHaveScreenshot('repository-created-success.png', {
            mask: [page.locator('[data-testid="repository-name-header"]')],
            maxDiffPixels: 100
        });
    });

    test('should validate repository creation form @visual', async () => {
        await loginPage.navigateToLogin();
        await loginPage.login(
            TestData.users.valid.username,
            TestData.users.valid.password
        );

        await newRepoPage.navigateToNewRepo();

        // Test validation: Try to submit empty form
        await newRepoPage.repositoryNameInput.fill('');
        await newRepoPage.createRepositoryButton.click();

        // Visual test: Verify error state
        await expect(page.locator('.flash-error')).toHaveScreenshot('repository-name-validation-error.png');

        // Test validation: Invalid repository name
        await newRepoPage.repositoryNameInput.fill(TestData.repositories.invalid.name);
        await expect(page.locator('.error')).toHaveScreenshot('invalid-repository-name-error.png');
    });

    test('should mock API responses for offline testing @api', async () => {
        // Mock empty repositories list
        await apiMocks.mockUserRepositoriesList(page, []);

        await loginPage.navigateToLogin();
        await loginPage.login(
            TestData.users.valid.username,
            TestData.users.valid.password
        );

        // Navigate to repositories page to see mocked empty state
        await page.goto('/?tab=repositories');

        // Visual test: Verify empty state with mocked API
        await expect(page.locator('[data-testid="repository-list"]')).toHaveScreenshot('empty-repositories-list-mocked.png');
    });

    test.afterEach(async () => {
        await page.close();
    });
});