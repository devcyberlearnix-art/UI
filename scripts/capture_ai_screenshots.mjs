import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const outputDir = path.resolve('../LMS/docs/screenshots');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

function generateStudentToken() {
  function b64url(obj) {
    return Buffer.from(JSON.stringify(obj)).toString('base64url');
  }
  const h = b64url({ alg: 'HS256', typ: 'JWT' });
  const now = Math.floor(Date.now() / 1000);
  const p = b64url({
    sub: '1d719939-6607-539c-bb4f-4b9e08cbbe53',
    userId: '1d719939-6607-539c-bb4f-4b9e08cbbe53',
    email: 'student08@cyberlearnix.test',
    role: 'STUDENT',
    type: 'access',
    iss: 'cyberlearnix',
    aud: 'cyberlearnix-clients',
    iat: now,
    exp: now + 7200,
  });
  const sig = crypto
    .createHmac('sha256', '8c4e9d2f1a7b6c5d9e3f0a1b7c8d4e5f9a2b6c1d8e7f3a4b5c9d1e6f8a2b7c3')
    .update(h + '.' + p)
    .digest('base64url');

  return h + '.' + p + '.' + sig;
}

const token = generateStudentToken();
const studentUser = {
  id: '1d719939-6607-539c-bb4f-4b9e08cbbe53',
  userId: '1d719939-6607-539c-bb4f-4b9e08cbbe53',
  email: 'student08@cyberlearnix.test',
  role: 'student',
  firstName: 'Student',
  lastName: '08',
  name: 'Student 08',
};

async function run() {
  console.log('Launching Chromium for AI Assistant verification & screenshot capture...');
  const browser = await chromium.launch({ headless: true });

  // 1. Desktop Context (1440x900)
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  // Inject authentication into localStorage prior to navigation
  await context.addInitScript(({ token, studentUser }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('accessToken', token);
    localStorage.setItem('authToken', token);
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(studentUser));
  }, { token, studentUser });

  const page = await context.newPage();

  // -------------------------------------------------------------
  // SCREEN 1: Student Dashboard with Floating AI Drawer Open
  // -------------------------------------------------------------
  console.log('Navigating to Student Dashboard...');
  await page.goto('http://localhost:5173/student/dashboard', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Click the floating Ask Asivo AI button
  console.log('Opening Asivo AI Drawer...');
  const aiButton = page.locator('button:has-text("Ask Asivo AI")');
  if (await aiButton.isVisible()) {
    await aiButton.click();
    await page.waitForTimeout(1000);
  }

  const drawerShotPath = path.join(outputDir, 'ai_assistant_drawer_desktop.png');
  await page.screenshot({ path: drawerShotPath, fullPage: false });
  console.log(`Saved: ${drawerShotPath}`);

  // -------------------------------------------------------------
  // SCREEN 2: Mobile Viewport (390x844) with AI Drawer
  // -------------------------------------------------------------
  console.log('Capturing Mobile Viewport...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  const mobileShotPath = path.join(outputDir, 'ai_assistant_drawer_mobile.png');
  await page.screenshot({ path: mobileShotPath, fullPage: false });
  console.log(`Saved: ${mobileShotPath}`);

  // Reset viewport to desktop
  await page.setViewportSize({ width: 1440, height: 900 });

  // -------------------------------------------------------------
  // SCREEN 3: Dedicated Full-Page AI Learning Hub (/student/ai-assistant)
  // -------------------------------------------------------------
  console.log('Navigating to AI Learning Hub...');
  await page.goto('http://localhost:5173/student/ai-assistant', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Send a grounded course inquiry
  console.log('Submitting question in AI Learning Hub chat...');
  const chatInput = page.locator('input[placeholder*="Ask any question"]');
  if (await chatInput.isVisible()) {
    await chatInput.fill('Explain Java Memory Management and Garbage Collection concepts.');
    await page.keyboard.press('Enter');
    // Wait for AI to respond with course-grounded answer
    await page.waitForTimeout(6000);
  }

  const hubShotPath = path.join(outputDir, 'ai_assistant_hub_desktop.png');
  await page.screenshot({ path: hubShotPath, fullPage: false });
  console.log(`Saved: ${hubShotPath}`);

  // -------------------------------------------------------------
  // SCREEN 4: Coding Mentor Tab
  // -------------------------------------------------------------
  console.log('Switching to Coding Mentor tab...');
  const codingTab = page.locator('button:has-text("Coding Mentor")');
  if (await codingTab.isVisible()) {
    await codingTab.click();
    await page.waitForTimeout(1000);

    const reviewButton = page.locator('button:has-text("Review Code")');
    if (await reviewButton.isVisible()) {
      await reviewButton.click();
      await page.waitForTimeout(4000);
    }
  }

  const codingShotPath = path.join(outputDir, 'ai_assistant_coding_mentor.png');
  await page.screenshot({ path: codingShotPath, fullPage: false });
  console.log(`Saved: ${codingShotPath}`);

  // -------------------------------------------------------------
  // SCREEN 5: Milestone Study Plan Tab
  // -------------------------------------------------------------
  console.log('Switching to Milestone Study Plan tab...');
  const studyTab = page.locator('button:has-text("Milestone Study Plan")');
  if (await studyTab.isVisible()) {
    await studyTab.click();
    await page.waitForTimeout(1000);

    const planButton = page.locator('button:has-text("Generate Milestone Roadmap")');
    if (await planButton.isVisible()) {
      await planButton.click();
      await page.waitForTimeout(4000);
    }
  }

  const studyShotPath = path.join(outputDir, 'ai_assistant_study_plan.png');
  await page.screenshot({ path: studyShotPath, fullPage: false });
  console.log(`Saved: ${studyShotPath}`);

  // -------------------------------------------------------------
  // SCREEN 6: ClassroomView with Asivo AI Tutor Tab
  // -------------------------------------------------------------
  console.log('Navigating to ClassroomView (Course 300)...');
  await page.goto('http://localhost:5173/student/courses/300/classroom', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  console.log('Clicking Asivo AI Tutor tab...');
  const aiTutorTab = page.locator('button:has-text("Asivo AI Tutor")');
  if (await aiTutorTab.isVisible()) {
    await aiTutorTab.click();
    await page.waitForTimeout(1000);

    const summarizeButton = page.locator('button:has-text("Summarize Lecture")');
    if (await summarizeButton.isVisible()) {
      await summarizeButton.click();
      await page.waitForTimeout(4000);
    }
  }

  const classroomShotPath = path.join(outputDir, 'ai_assistant_classroom_tab.png');
  await page.screenshot({ path: classroomShotPath, fullPage: false });
  console.log(`Saved: ${classroomShotPath}`);

  await browser.close();
  console.log('All screenshots captured successfully!');
}

run().catch((err) => {
  console.error('Screenshot script error:', err);
  process.exit(1);
});

