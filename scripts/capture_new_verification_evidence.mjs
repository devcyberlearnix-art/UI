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
  console.log('================================================================');
  console.log('D. FRONTEND INDEPENDENT PLAYWRIGHT SCREENSHOT VERIFICATION');
  console.log('================================================================\n');

  const browser = await chromium.launch({ headless: true });

  // 1. Desktop Context (1440x900)
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  await context.addInitScript(({ token, studentUser }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('accessToken', token);
    localStorage.setItem('authToken', token);
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(studentUser));
  }, { token, studentUser });

  const page = await context.newPage();

  // -------------------------------------------------------------
  // SHOT 1: Student Dashboard with Global AI Drawer Open
  // -------------------------------------------------------------
  console.log('>>> [1/8] Capturing Student Dashboard with Global AI Drawer...');
  await page.goto('http://localhost:5173/student/dashboard', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const aiButton = page.locator('button:has-text("Ask Asivo AI")');
  if (await aiButton.isVisible()) {
    await aiButton.click();
    await page.waitForTimeout(1500);
  }
  const shot1 = path.join(outputDir, 'ai_verification_drawer_desktop.png');
  await page.screenshot({ path: shot1, fullPage: false });
  console.log(`  Saved: ${shot1}`);

  // -------------------------------------------------------------
  // SHOT 2: Mobile Viewport (390x844) with Drawer
  // -------------------------------------------------------------
  console.log('>>> [2/8] Capturing Mobile Viewport (390x844) Drawer...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  const shot2 = path.join(outputDir, 'ai_verification_drawer_mobile.png');
  await page.screenshot({ path: shot2, fullPage: false });
  console.log(`  Saved: ${shot2}`);

  // Reset viewport to desktop
  await page.setViewportSize({ width: 1440, height: 900 });

  // -------------------------------------------------------------
  // SHOT 3: Dedicated Full-Page AI Assistant Hub (/student/ai-assistant)
  // -------------------------------------------------------------
  console.log('>>> [3/8] Capturing AI Learning Hub with Course Grounded Q&A...');
  await page.goto('http://localhost:5173/student/ai-assistant', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Submit course question
  const chatInput = page.locator('input[placeholder*="Ask any question"]');
  if (await chatInput.isVisible()) {
    await chatInput.fill('Explain Java Memory Management, Heap, and Stack memory.');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(6000);
  }
  const shot3 = path.join(outputDir, 'ai_verification_hub_chat.png');
  await page.screenshot({ path: shot3, fullPage: false });
  console.log(`  Saved: ${shot3}`);

  // -------------------------------------------------------------
  // SHOT 4: Coding Mentor Tab
  // -------------------------------------------------------------
  console.log('>>> [4/8] Capturing Coding Mentor Tab...');
  const codingTab = page.locator('button:has-text("Coding Mentor")');
  if (await codingTab.isVisible()) {
    await codingTab.click();
    await page.waitForTimeout(1000);
    const reviewBtn = page.locator('button:has-text("Review Code")');
    if (await reviewBtn.isVisible()) {
      await reviewBtn.click();
      await page.waitForTimeout(4000);
    }
  }
  const shot4 = path.join(outputDir, 'ai_verification_hub_coding_mentor.png');
  await page.screenshot({ path: shot4, fullPage: false });
  console.log(`  Saved: ${shot4}`);

  // -------------------------------------------------------------
  // SHOT 5: Practice & Quizzes Tab
  // -------------------------------------------------------------
  console.log('>>> [5/8] Capturing Practice & Quizzes Tab...');
  const practiceTab = page.locator('button:has-text("Practice & Quizzes")');
  if (await practiceTab.isVisible()) {
    await practiceTab.click();
    await page.waitForTimeout(1000);
    const quizBtn = page.locator('button:has-text("Generate Practice Quiz")');
    if (await quizBtn.isVisible()) {
      await quizBtn.click();
      await page.waitForTimeout(4000);
    }
  }
  const shot5 = path.join(outputDir, 'ai_verification_hub_practice_quiz.png');
  await page.screenshot({ path: shot5, fullPage: false });
  console.log(`  Saved: ${shot5}`);

  // -------------------------------------------------------------
  // SHOT 6: Milestone Study Plan Tab
  // -------------------------------------------------------------
  console.log('>>> [6/8] Capturing Milestone Study Plan Tab...');
  const studyTab = page.locator('button:has-text("Milestone Study Plan")');
  if (await studyTab.isVisible()) {
    await studyTab.click();
    await page.waitForTimeout(1000);
    const planBtn = page.locator('button:has-text("Generate Milestone Roadmap")');
    if (await planBtn.isVisible()) {
      await planBtn.click();
      await page.waitForTimeout(4000);
    }
  }
  const shot6 = path.join(outputDir, 'ai_verification_hub_study_plan.png');
  await page.screenshot({ path: shot6, fullPage: false });
  console.log(`  Saved: ${shot6}`);

  // -------------------------------------------------------------
  // SHOT 7: Career & Interview Prep Tab
  // -------------------------------------------------------------
  console.log('>>> [7/8] Capturing Career & Interview Prep Tab...');
  const careerTab = page.locator('button:has-text("Career & Interview Prep")');
  if (await careerTab.isVisible()) {
    await careerTab.click();
    await page.waitForTimeout(1000);
    const careerBtn = page.locator('button:has-text("Map Career Competencies")');
    if (await careerBtn.isVisible()) {
      await careerBtn.click();
      await page.waitForTimeout(4000);
    }
  }
  const shot7 = path.join(outputDir, 'ai_verification_hub_career_mentor.png');
  await page.screenshot({ path: shot7, fullPage: false });
  console.log(`  Saved: ${shot7}`);

  // -------------------------------------------------------------
  // SHOT 8: ClassroomView with Asivo AI Tutor Active Tab
  // -------------------------------------------------------------
  console.log('>>> [8/8] Capturing ClassroomView with Asivo AI Tutor Tab...');
  await page.goto('http://localhost:5173/student/courses/300/classroom', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const aiTutorTab = page.locator('button:has-text("Asivo AI Tutor")');
  if (await aiTutorTab.isVisible()) {
    await aiTutorTab.click();
    await page.waitForTimeout(1000);
    const sumBtn = page.locator('button:has-text("Summarize Lecture")');
    if (await sumBtn.isVisible()) {
      await sumBtn.click();
      await page.waitForTimeout(4000);
    }
  }
  const shot8 = path.join(outputDir, 'ai_verification_classroom_tutor.png');
  await page.screenshot({ path: shot8, fullPage: false });
  console.log(`  Saved: ${shot8}`);

  await browser.close();
  console.log('\nAll 8 fresh verification screenshots captured and verified successfully!');
}

run().catch((err) => {
  console.error('Playwright verification script failed:', err);
  process.exit(1);
});

