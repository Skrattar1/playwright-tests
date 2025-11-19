import * as dotenv from "dotenv";

dotenv.config();

export const TestData = {
    users: {
        valid: {
            username: process.env.GITHUB_USERNAME || 'test_user',
            password: process.env.GITHUB_PASSWORD || 'test_password_123'
        }
    },
    repositories: {
        valid: {
            name: `test-repo-${Date.now()}`,
            description: 'Test repository created by automated tests'
        },
        invalid: {
            name: 'invalid/repo/name',
            description: ''
        }
    },
    config: {
        timeout: parseInt(process.env.TEST_TIMEOUT || '60000'),
        headless: process.env.HEADLESS !== 'false'
    }
};