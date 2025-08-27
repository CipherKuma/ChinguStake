const { chromium } = require('playwright');

async function testKaiaStakingApp() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  // Listen for console messages
  const consoleMessages = [];
  page.on('console', (msg) => {
    consoleMessages.push({
      type: msg.type(),
      text: msg.text(),
      location: msg.location()
    });
  });
  
  // Listen for page errors
  const pageErrors = [];
  page.on('pageerror', (error) => {
    pageErrors.push({
      message: error.message,
      stack: error.stack
    });
  });
  
  // Listen for failed requests
  const networkErrors = [];
  page.on('response', (response) => {
    if (response.status() >= 400) {
      networkErrors.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText()
      });
    }
  });
  
  try {
    console.log('Navigating to http://localhost:3002...');
    await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });
    
    // Wait a moment for any dynamic content to load
    await page.waitForTimeout(2000);
    
    // Take a screenshot
    const screenshot = await page.screenshot({ 
      path: 'E:\\projects\\ChinguStake\\kaia-staking-circles\\app-screenshot.png',
      fullPage: true 
    });
    
    // Get page title and content
    const title = await page.title();
    const url = page.url();
    
    // Try to get some basic page information
    const pageContent = await page.evaluate(() => {
      return {
        hasHeader: !!document.querySelector('header'),
        hasMain: !!document.querySelector('main'),
        hasCircles: !!document.querySelector('[class*="circle"]') || !!document.querySelector('[id*="circle"]'),
        bodyClasses: document.body.className,
        visibleText: document.body.innerText.slice(0, 500), // First 500 chars
        lang: document.documentElement.lang || 'not-set'
      };
    });
    
    console.log('\n=== TEST RESULTS ===');
    console.log(`Title: ${title}`);
    console.log(`URL: ${url}`);
    console.log(`Language: ${pageContent.lang}`);
    console.log(`Has Header: ${pageContent.hasHeader}`);
    console.log(`Has Main: ${pageContent.hasMain}`);
    console.log(`Has Circles: ${pageContent.hasCircles}`);
    console.log(`Body Classes: ${pageContent.bodyClasses}`);
    
    console.log('\n=== PAGE CONTENT PREVIEW ===');
    console.log(pageContent.visibleText);
    
    console.log('\n=== CONSOLE MESSAGES ===');
    if (consoleMessages.length === 0) {
      console.log('No console messages found');
    } else {
      consoleMessages.forEach((msg, i) => {
        console.log(`${i + 1}. [${msg.type.toUpperCase()}] ${msg.text}`);
      });
    }
    
    console.log('\n=== PAGE ERRORS ===');
    if (pageErrors.length === 0) {
      console.log('No page errors found');
    } else {
      pageErrors.forEach((error, i) => {
        console.log(`${i + 1}. ${error.message}`);
        if (error.stack) console.log(`   Stack: ${error.stack.slice(0, 200)}...`);
      });
    }
    
    console.log('\n=== NETWORK ERRORS ===');
    if (networkErrors.length === 0) {
      console.log('No network errors found');
    } else {
      networkErrors.forEach((error, i) => {
        console.log(`${i + 1}. [${error.status}] ${error.url} - ${error.statusText}`);
      });
    }
    
    console.log('\n=== SCREENSHOT ===');
    console.log('Screenshot saved to: E:\\projects\\ChinguStake\\kaia-staking-circles\\app-screenshot.png');
    
  } catch (error) {
    console.error('Error during testing:', error);
  } finally {
    await browser.close();
  }
}

testKaiaStakingApp();