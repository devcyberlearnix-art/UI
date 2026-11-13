import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const BASE_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:8079';

const ARTIFACT_DIR = path.resolve('artifacts/ui-verification-2026-11-10');
const DOCS_DIR = path.resolve('docs/asivo-2/PHASE2/screenshots/ui-verification-2026-11-10');

if (!fs.existsSync(ARTIFACT_DIR)) fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
if (!fs.existsSync(DOCS_DIR)) fs.mkdirSync(DOCS_DIR, { recursive: true });

async function saveScreenshot(page, filename, options = {}) {
  const filePath = path.join(ARTIFACT_DIR, filename);
  await page.screenshot({ path: filePath, ...options });
  // Also copy to docs directory
  fs.copyFileSync(filePath, path.join(DOCS_DIR, filename));
  console.log(`[Screenshot] ✓ Saved ${filename}`);
}

async function runVerification() {
  console.log('===============================================================');
  console.log('🚀 STARTING COMPREHENSIVE CMS AUDIT & PLAYWRIGHT VERIFICATION');
  console.log('===============================================================');

  // 1. Authenticate as MAIN_ADMIN
  console.log('\n[1] Authenticating as MAIN_ADMIN (dev.cyberlearnix@gmail.com)...');
  const loginRes = await fetch(`${API_URL}/api/v1/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dev.cyberlearnix@gmail.com', password: 'MainAdmin@123' })
  });

  const loginData = await loginRes.json();
  const token = loginData?.authentication?.accessToken;
  const adminObj = loginData?.admin;

  if (!token) {
    throw new Error('Failed to authenticate admin: ' + JSON.stringify(loginData));
  }
  console.log('✓ Successfully retrieved admin JWT token');

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });

  const page = await context.newPage();

  // Inject token into localStorage for all navigations
  await page.addInitScript(({ token, adminObj }) => {
    localStorage.setItem('lms_token', token);
    localStorage.setItem('access_token', token);
    localStorage.setItem('lms_user', JSON.stringify({ ...adminObj, role: 'super_admin' }));
  }, { token, adminObj });

  // -------------------------------------------------------------
  // SCREEN 1: Admin Dashboard (1920x1080 Desktop)
  // -------------------------------------------------------------
  console.log('\n[2] Navigating to Admin Dashboard (Desktop 1920x1080)...');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${BASE_URL}/admin/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await saveScreenshot(page, '01-admin-dashboard-desktop.png');

  // -------------------------------------------------------------
  // SCREEN 2: Homepage / Website Management Hub
  // -------------------------------------------------------------
  console.log('\n[3] Navigating to Website Management Hub (Desktop 1920x1080)...');
  await page.goto(`${BASE_URL}/admin/website-management`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await saveScreenshot(page, '02-homepage-management-desktop.png');

  // -------------------------------------------------------------
  // SCREEN 3: Hero Editor List & Controls
  // -------------------------------------------------------------
  console.log('\n[4] Navigating to Hero Section Editor (Desktop 1920x1080)...');
  await page.goto(`${BASE_URL}/admin/website-management/hero`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await saveScreenshot(page, '03-hero-editor-desktop.png');

  // -------------------------------------------------------------
  // WORKFLOW: HERO CMS UPLOAD, PREVIEW, SAVE & PUBLISH
  // -------------------------------------------------------------
  console.log('\n[5] Executing Hero Campaign Edit & Image Upload Journey...');
  const editBtn = page.locator('button[title="Edit Campaign"]').first();
  const createHeroBtn = page.locator('button:has-text("New Hero Campaign")').first();

  if (await editBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
    console.log('Clicking Edit Campaign button...');
    await editBtn.click();
    await page.waitForTimeout(1500);
  } else if (await createHeroBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
    console.log('Clicking New Hero Campaign button...');
    await createHeroBtn.click();
    await page.waitForTimeout(1500);
  }

  // Upload Desktop Hero Image
  console.log('Uploading Desktop Hero Image...');
  const desktopInput = page.locator('input[type="file"]').first();
  await desktopInput.waitFor({ state: 'attached', timeout: 10000 });
  await desktopInput.setInputFiles(path.resolve('test-assets/test-banner-desktop.png'));
  await page.waitForTimeout(2500);

  // Upload Mobile Hero Image
  console.log('Uploading Mobile Hero Image...');
  const mobileInput = page.locator('input[type="file"]').nth(1);
  if (await mobileInput.count() > 0) {
    await mobileInput.setInputFiles(path.resolve('test-assets/test-banner-mobile.png'));
    await page.waitForTimeout(2500);
  }

  // Preview Desktop Frame
  console.log('Capturing Desktop Hero Preview Simulator...');
  const desktopPreviewTab = page.locator('button[title="Desktop Preview"]');
  if (await desktopPreviewTab.isVisible()) {
    await desktopPreviewTab.click();
    await page.waitForTimeout(1000);
  }
  await saveScreenshot(page, '04-hero-desktop-image-preview.png');

  // Preview Mobile Frame
  console.log('Capturing Mobile Hero Preview Simulator...');
  const mobilePreviewTab = page.locator('button[title="Mobile Device Preview"]');
  if (await mobilePreviewTab.isVisible()) {
    await mobilePreviewTab.click();
    await page.waitForTimeout(1000);
  }
  await saveScreenshot(page, '05-hero-mobile-image-preview.png');

  // Save and Publish Hero
  console.log('Saving and Publishing Hero Campaign...');
  const saveDraftBtn = page.locator('button:has-text("Save Draft Changes")');
  if (await saveDraftBtn.isVisible()) {
    await saveDraftBtn.click();
    await page.waitForTimeout(2000);
  }

  const publishHeroBtn = page.locator('button:has-text("Publish Live Now")');
  if (await publishHeroBtn.isVisible()) {
    await publishHeroBtn.click();
    await page.waitForTimeout(2500);
  }

  // Return back to list
  const backToListBtn = page.locator('button[title="Back to Hero Campaigns List"]');
  if (await backToListBtn.isVisible()) {
    await backToListBtn.click();
    await page.waitForTimeout(1000);
  }

  // -------------------------------------------------------------
  // SCREEN 6: Banner Management Dashboard (Desktop 1920x1080)
  // -------------------------------------------------------------
  console.log('\n[6] Navigating to Promotional Banner Management (Desktop 1920x1080)...');
  await page.goto(`${BASE_URL}/admin/banners`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await saveScreenshot(page, '06-banner-management-desktop.png');

  // -------------------------------------------------------------
  // WORKFLOW: BANNER UPLOAD & CONTRAST TELEMETRY PREVIEW
  // -------------------------------------------------------------
  console.log('\n[7] Opening Create Banner Modal & Uploading 16:9 Asset...');
  const createBannerBtn = page.locator('button:has-text("Create Banner")');
  await createBannerBtn.click();
  await page.waitForTimeout(1000);

  // Fill Banner Info
  await page.fill('input[placeholder="e.g. Master Distributed Systems with Go"]', 'Cloud Architecture Masterclass 2026');
  await page.fill('textarea[placeholder*="Brief overview"]', 'Hands-on microservices resilience and distributed event sagas.');

  // Upload Desktop Banner
  const bannerDesktopFileInput = page.locator('input[type="file"]').first();
  await bannerDesktopFileInput.waitFor({ state: 'attached', timeout: 10000 });
  await bannerDesktopFileInput.setInputFiles(path.resolve('test-assets/test-banner-desktop.png'));
  await page.waitForTimeout(2500);

  // Capture Banner Modal & Live Readability Preview
  await saveScreenshot(page, '07-banner-upload-preview.png');

  // Save the Banner
  const publishBannerBtn = page.locator('button:has-text("Publish Banner")');
  await publishBannerBtn.click();
  await page.waitForTimeout(3000);

  // Capture Banner Published in Grid
  await saveScreenshot(page, '08-banner-published-result.png');

  // -------------------------------------------------------------
  // NEGATIVE TESTS: OVERSIZED FILE REJECTION
  // -------------------------------------------------------------
  console.log('\n[8] Executing Negative Tests (Oversized File Rejection)...');
  await createBannerBtn.click();
  await page.waitForTimeout(1000);

  // Attempt to upload oversized file (5.5MB)
  const negFileInput = page.locator('input[type="file"]').first();
  await negFileInput.waitFor({ state: 'attached', timeout: 8000 });
  await negFileInput.setInputFiles(path.resolve('test-assets/test-oversized.jpg'));
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '13-upload-validation-error.png');

  // Close modal
  const cancelBtn = page.locator('button:has-text("Cancel")').first();
  if (await cancelBtn.isVisible()) {
    await cancelBtn.click();
    await page.waitForTimeout(500);
  }

  // -------------------------------------------------------------
  // SCREEN 14: Upload Success State
  // -------------------------------------------------------------
  console.log('\n[9] Capturing Upload Success Feedback State...');
  const editBannerFirst = page.locator('button[title="Edit Banner Payload"]').first();
  if (await editBannerFirst.isVisible()) {
    await editBannerFirst.click();
    await page.waitForTimeout(1200);
    await saveScreenshot(page, '14-upload-success-state.png');
    const closeFormBtn = page.locator('button:has-text("Cancel")').first();
    if (await closeFormBtn.isVisible()) await closeFormBtn.click();
  }

  // -------------------------------------------------------------
  // SCREEN 9 & 10: Public Landing Page Storefront (Desktop & Mobile)
  // -------------------------------------------------------------
  console.log('\n[10] Navigating to Public Storefront (Desktop 1920x1080)...');
  const publicContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const publicPage = await publicContext.newPage();
  await publicPage.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForTimeout(2500);
  await saveScreenshot(publicPage, '09-public-homepage-desktop.png');

  console.log('\n[11] Public Storefront Mobile (390x844)...');
  await publicPage.setViewportSize({ width: 390, height: 844 });
  await publicPage.waitForTimeout(1500);
  await saveScreenshot(publicPage, '10-public-homepage-mobile.png');

  // -------------------------------------------------------------
  // PHASE 5: FULL RESPONSIVE AUDIT ACROSS ALL 6 VIEWPORTS
  // -------------------------------------------------------------
  console.log('\n[12] Executing Full Responsive Audit Across All 6 Viewports...');

  // Hero Editor Responsive Checks
  await page.goto(`${BASE_URL}/admin/website-management/hero`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Tablet 768x1024
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '11-hero-editor-tablet.png');

  // Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '12-hero-editor-mobile.png');

  // Banner Management Responsive Checks
  await page.goto(`${BASE_URL}/admin/banners`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Laptop 1440x900
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '15-banner-management-laptop-1440.png');

  // Laptop 1366x768
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '16-banner-management-laptop-1366.png');

  // Tablet 768x1024
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '17-banner-management-tablet-768.png');

  // Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '18-banner-management-mobile-390.png');

  // Mobile 360x800
  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '19-banner-management-mobile-360.png');

  // Public Homepage Laptop 1440x900
  await publicPage.setViewportSize({ width: 1440, height: 900 });
  await publicPage.waitForTimeout(1000);
  await saveScreenshot(publicPage, '20-public-homepage-laptop-1440.png');

  // Admin Dashboard Tablet & Mobile
  await page.goto(`${BASE_URL}/admin/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '21-admin-dashboard-tablet.png');

  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '22-admin-dashboard-mobile.png');

  await browser.close();
  console.log('\n===============================================================');
  console.log('✅ PLAYWRIGHT VERIFICATION & SCREENSHOT CAPTURE COMPLETE!');
  console.log('===============================================================');
}

runVerification().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
