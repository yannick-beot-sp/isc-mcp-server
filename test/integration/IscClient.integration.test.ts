import { describe, it, expect, beforeAll } from 'vitest';
import { IscClient } from '../../IscClient.js';
import { DefaultIscTenantManager } from '../../DefaultIscTenantManager.js';
import type { ISCTenantInfo } from '../../IscTenantManager.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Integration tests for IscClient
 *
 * These tests require valid SailPoint credentials to be set in environment variables:
 * - SAIL_BASE_URL: Your SailPoint tenant base URL
 * - SAIL_CLIENT_ID: Your OAuth client ID
 * - SAIL_CLIENT_SECRET: Your OAuth client secret
 *
 * To run these tests:
 * 1. Create a .env file with the required credentials
 * 2. Run: npm test
 */
describe('IscClient Integration Tests', () => {
    let tenantManager: DefaultIscTenantManager;
    let tenantInfo: ISCTenantInfo;
    let client: IscClient;

    beforeAll(async () => {
        // Verify environment variables are set
        if (!process.env.SAIL_BASE_URL || !process.env.SAIL_CLIENT_ID || !process.env.SAIL_CLIENT_SECRET) {
            throw new Error(
                'Missing required environment variables. Please set SAIL_BASE_URL, SAIL_CLIENT_ID, and SAIL_CLIENT_SECRET'
            );
        }

        // Initialize tenant manager and get tenant info
        tenantManager = new DefaultIscTenantManager();
        const tenants = await tenantManager.getTenants();

        if (tenants.length === 0) {
            throw new Error('No tenants found');
        }

        tenantInfo = tenants[0]!;
        client = new IscClient(tenantManager, tenantInfo);
    });

    describe('getBranding', () => {
        it('should retrieve branding configuration', async () => {
            const branding = await client.getBranding();
            console.log('Retrieved branding:', JSON.stringify(branding, null, 2));

            expect(branding).toHaveProperty('name');
            expect(branding).toHaveProperty('productName');
            expect(branding).toHaveProperty('actionButtonColor');
            expect(branding).toHaveProperty('activeLinkColor');
            expect(branding).toHaveProperty('navigationColor');
            expect(branding).toHaveProperty('emailFromAddress');


            expect(branding).toBeDefined();
            expect(typeof branding!.name).toBe('string');
            expect(typeof branding!.productName).toBe('string');
            expect(typeof branding!.actionButtonColor).toBe('string');
            expect(typeof branding!.activeLinkColor).toBe('string');
            expect(typeof branding!.navigationColor).toBe('string');

            //emailFromAddress can be null
            //expect(typeof branding!.emailFromAddress).toBe('string');

        });


    });

    describe('updateBranding', () => {
        it('should update branding with text fields only', async () => {
            // First, get current branding
            const currentBranding = await client.getBranding();

            if (!currentBranding) {
                throw new Error('No current branding found');
            }

            // Update with modified data
            const updatedBranding = await client.updateBranding({
                productName: currentBranding.productName,
                actionButtonColor: currentBranding.actionButtonColor,
                activeLinkColor: '0071CE',
                navigationColor: currentBranding.navigationColor,
                emailFromAddress: currentBranding.emailFromAddress,
                loginInformationalMessage: currentBranding.loginInformationalMessage,
                fileStandard: undefined
            });
            console.log('Updated branding:', JSON.stringify(updatedBranding, null, 2));
            expect(updatedBranding).toBeDefined();
            expect(updatedBranding.actionButtonColor).toBe('FF5733');

          
/*
            // Restore original branding
            await client.updateBranding({
                productName: currentBranding.productName,
                actionButtonColor: currentBranding.actionButtonColor,
                activeLinkColor: currentBranding.activeLinkColor,
                navigationColor: currentBranding.navigationColor,
                emailFromAddress: currentBranding.emailFromAddress,
                loginInformationalMessage: currentBranding.loginInformationalMessage
            });*/
        });
/*
        it('should update branding with image file', async () => {
            // First, get current branding
            const currentBrandings = await client.getBranding();
            const currentBranding = currentBrandings[0];

            if (!currentBranding) {
                throw new Error('No current branding found');
            }

            // Create a simple 1x1 PNG image buffer for testing
            // PNG header + minimal valid PNG data
            const testImageBuffer = Buffer.from([
                0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
                0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
                0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 dimensions
                0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
                0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, // IDAT chunk
                0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
                0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00,
                0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, // IEND chunk
                0x42, 0x60, 0x82
            ]);

            const updatedBranding = await client.updateBranding({
                productName: currentBranding.productName,
                actionButtonColor: currentBranding.actionButtonColor,
                activeLinkColor: currentBranding.activeLinkColor,
                navigationColor: currentBranding.navigationColor,
                emailFromAddress: currentBranding.emailFromAddress,
                loginInformationalMessage: currentBranding.loginInformationalMessage,
                fileStandard: testImageBuffer
            });

            expect(updatedBranding).toBeDefined();
            expect(updatedBranding.productName).toBe(currentBranding.productName);

            console.log('Updated branding with image:', JSON.stringify(updatedBranding, null, 2));
        });

        it('should update branding with custom name', async () => {
            const currentBrandings = await client.getBranding();
            const currentBranding = currentBrandings[0];

            if (!currentBranding) {
                throw new Error('No current branding found');
            }

            // Update using the default name parameter
            const updatedBranding = await client.updateBranding({
                productName: currentBranding.productName,
                actionButtonColor: currentBranding.actionButtonColor,
                activeLinkColor: currentBranding.activeLinkColor,
                navigationColor: currentBranding.navigationColor,
                emailFromAddress: currentBranding.emailFromAddress,
                loginInformationalMessage: 'Custom Name Test'
            }, currentBranding.name);

            expect(updatedBranding).toBeDefined();
            expect(updatedBranding.name).toBe(currentBranding.name);
            expect(updatedBranding.loginInformationalMessage).toBe('Custom Name Test');

            // Restore original
            await client.updateBranding({
                productName: currentBranding.productName,
                actionButtonColor: currentBranding.actionButtonColor,
                activeLinkColor: currentBranding.activeLinkColor,
                navigationColor: currentBranding.navigationColor,
                emailFromAddress: currentBranding.emailFromAddress,
                loginInformationalMessage: currentBranding.loginInformationalMessage
            }, currentBranding.name);
        });

        */
    });
        
});
