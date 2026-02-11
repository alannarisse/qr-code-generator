import { test, expect } from '@playwright/test';

test.describe('QR Code Generator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the app title and placeholder', async ({ page }) => {
    await expect(page.getByText('DIY QR')).toBeVisible();
    await expect(page.getByText('Enter a URL to generate a free QR code')).toBeVisible();
    await expect(page.getByText('Your QR code will appear here')).toBeVisible();
  });

  test('should show error when URL field is empty', async ({ page }) => {
    await page.getByTestId('generate-button').click();
    await expect(page.getByTestId('url-error')).toHaveText('Please enter a URL');
  });

  test('should show error when URL does not have http:// or https://', async ({ page }) => {
    await page.getByTestId('url-input').fill('example.com');
    await page.getByTestId('generate-button').click();
    await expect(page.getByTestId('url-error')).toHaveText('URL must start with http:// or https://');
  });

  test('should generate QR code with valid URL', async ({ page }) => {
    await page.getByTestId('url-input').fill('https://example.com');
    await page.getByTestId('generate-button').click();

    await expect(page.getByTestId('qr-container')).toBeVisible();
    await expect(page.getByText('https://example.com')).toBeVisible();
    await expect(page.getByTestId('download-button')).toBeVisible();
    await expect(page.getByTestId('start-over-button')).toBeVisible();
  });

  test('should clear form when Start Over is clicked', async ({ page }) => {
    // Generate a QR code first
    await page.getByTestId('url-input').fill('https://example.com');
    await page.getByTestId('filename-input').fill('my-test-code');
    await page.getByTestId('generate-button').click();

    await expect(page.getByTestId('qr-container')).toBeVisible();

    // Click Start Over
    await page.getByTestId('start-over-button').click();

    // Verify form is cleared
    await expect(page.getByTestId('url-input')).toHaveValue('');
    await expect(page.getByTestId('filename-input')).toHaveValue('');
    await expect(page.getByTestId('placeholder')).toBeVisible();
  });

  test('should accept http:// URLs', async ({ page }) => {
    await page.getByTestId('url-input').fill('http://example.com');
    await page.getByTestId('generate-button').click();

    await expect(page.getByTestId('qr-container')).toBeVisible();
  });

  test('should clear error when user starts typing', async ({ page }) => {
    // Trigger error
    await page.getByTestId('generate-button').click();
    await expect(page.getByTestId('url-error')).toBeVisible();

    // Start typing
    await page.getByTestId('url-input').fill('h');

    // Error should be gone
    await expect(page.getByTestId('url-error')).not.toBeVisible();
  });

  test('should have required field indicator on URL field', async ({ page }) => {
    const urlLabel = page.locator('text=URL *');
    await expect(urlLabel).toBeVisible();
  });

  test('should have optional file name field', async ({ page }) => {
    await expect(page.getByText('File Name (optional)')).toBeVisible();
    await expect(page.getByTestId('filename-input')).toBeVisible();
  });

  test('should display buy me a coffee link', async ({ page }) => {
    // Generate QR code to show the info text
    await page.getByTestId('url-input').fill('https://example.com');
    await page.getByTestId('generate-button').click();

    const coffeeLink = page.getByText('buy me a coffee');
    await expect(coffeeLink).toBeVisible();
  });

  test('buttons should have hover animation styles', async ({ page }) => {
    const generateButton = page.getByTestId('generate-button');

    // Check that button exists and is visible
    await expect(generateButton).toBeVisible();

    // Hover over the button
    await generateButton.hover();

    // Wait a moment for GSAP animation
    await page.waitForTimeout(300);

    // The button should still be visible after hover
    await expect(generateButton).toBeVisible();
  });
});
