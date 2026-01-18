import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';

// Load environment variables from .env file
config();

export default defineConfig({
    test: {
        root: './test',
        globals: true,
        environment: 'node',
        setupFiles: [],
        testTimeout: 30000, // 30 seconds for API calls
    },
});
