import { test, expect } from '@playwright/test';

test.describe('Checkout Flow', () => {
    test('should complete the checkout flow successfully', async ({ page }) => {
        // Navigate to a card listing or add to cart
        // Since we need an active listing, we'll navigate directly to a mock checkout if possible or simulate the journey
        await page.goto('/marketplace');

        // This is a template for the user to refine based on their actual URL structure and data
        // 1. Find a listing and click it
        // 2. Click "Buy Now" or "Add to Cart"
        // 3. Navigate to /checkout

        // Assuming we are on /checkout
        await page.goto('/checkout');

        // Fill contact info
        await page.fill('input#email', 'test@example.com');
        await page.fill('input#phone', '(123) 456-7890');

        // Fill logistics
        await page.fill('input#firstName', 'John');
        await page.fill('input#lastName', 'Doe');
        await page.fill('input#address', '123 Test St');
        await page.fill('input#city', 'Los Angeles');
        await page.fill('input#state', 'CA');
        await page.fill('input#zip', '90001');

        // Continue to shipping
        await page.click('button:has-text("Set Logistics Course")');

        // Wait for Shipping step
        await expect(page.locator('button:has-text("Shipping")')).toBeVisible();

        // Select shipping method (default is standard)
        await page.click('button:has-text("Set Logistics Course")'); // This matches the handleContinue logic which moves to review

        // Wait for Review step
        await expect(page.locator('button:has-text("Review")')).toBeVisible();
        await page.click('button:has-text("Set Logistics Course")'); // This moves to payment

        // Wait for Payment step
        await expect(page.locator('button:has-text("Payment")')).toBeVisible();

        // We stop here to avoid actual Stripe redirect in CI, or mock the API
        console.log('E2E Flow reached payment step successfully');
    });
});
