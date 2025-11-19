import { APIRequestContext, Page, request, Route } from '@playwright/test';

export class GitHubApiMocks {
    private apiContext: APIRequestContext;

    constructor(apiContext: APIRequestContext) {
        this.apiContext = apiContext;
    }

    async mockCreateRepositoryResponse(page: Page, repoName: string, mockResponse: any = {}): Promise<void> {
        await page.route('**/user/repos', async (route: Route) => {
            const response = await this.apiContext.post('https://api.github.com/user/repos', {
                data: {
                    name: repoName,
                    description: 'Test repository',
                    private: false,
                    ...mockResponse
                }
            });

            // Modify the response to return our mock data
            await route.fulfill({
                status: 201,
                contentType: 'application/json',
                body: JSON.stringify({
                    id: Math.floor(Math.random() * 10000),
                    name: repoName,
                    full_name: `testuser/${repoName}`,
                    html_url: `https://github.com/testuser/${repoName}`,
                    ...mockResponse
                })
            });
        });
    }

    async mockUserRepositoriesList(page: Page, repos: any[] = []): Promise<void> {
        await page.route('**/user/repos**', async (route: Route) => {
            const mockRepos = repos.length > 0 ? repos : [
                {
                    name: 'test-repo-1',
                    full_name: 'testuser/test-repo-1',
                    private: false
                },
                {
                    name: 'test-repo-2',
                    full_name: 'testuser/test-repo-2',
                    private: true
                }
            ];

            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockRepos)
            });
        });
    }

    async mockRateLimitCheck(page: Page): Promise<void> {
        await page.route('**/rate_limit', async (route: Route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    resources: {
                        core: {
                            limit: 5000,
                            remaining: 4999,
                            reset: Date.now() + 3600000
                        }
                    }
                })
            });
        });
    }
}