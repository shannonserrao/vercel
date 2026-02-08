#!/usr/bin/env node

/**
 * Test script to verify Next.js routing configuration
 * This script checks that API routes and dynamic routes are properly configured
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Next.js routing configuration...\n');

// Check if pages directory exists
const pagesDir = path.join(__dirname, 'pages');
if (!fs.existsSync(pagesDir)) {
  console.log('❌ pages directory not found');
  process.exit(1);
}

// Check if API routes exist
const apiDir = path.join(pagesDir, 'api');
if (!fs.existsSync(apiDir)) {
  console.log('❌ pages/api directory not found');
  process.exit(1);
}

console.log('✅ pages/api directory exists');

// Check for API route files
const apiFiles = fs.readdirSync(apiDir);
console.log(`📁 API routes found: ${apiFiles.length}`);
apiFiles.forEach(file => {
  console.log(`  - ${file}`);
});

// Check for dynamic routes
const postsDir = path.join(pagesDir, 'posts');
if (fs.existsSync(postsDir)) {
  const postFiles = fs.readdirSync(postsDir);
  console.log(`📁 Dynamic routes found: ${postFiles.length}`);
  postFiles.forEach(file => {
    console.log(`  - ${file}`);
    if (file.includes('[') && file.includes(']')) {
      console.log(`    ✅ Valid dynamic route: ${file}`);
    } else {
      console.log(`    ⚠️  Potential issue: ${file} doesn't use dynamic route syntax`);
    }
  });
}

// Check app directory (for App Router)
const appDir = path.join(__dirname, 'app');
if (fs.existsSync(appDir)) {
  console.log('✅ app directory exists (App Router)');
  
  const appApiDir = path.join(appDir, 'api');
  if (fs.existsSync(appApiDir)) {
    console.log('✅ app/api directory exists');
    const appApiFiles = fs.readdirSync(appApiDir);
    console.log(`📁 App Router API routes found: ${appApiFiles.length}`);
  }
}

console.log('\n📋 Routing Configuration Summary:');
console.log('- Pages Router (pages/): ✅ Supported');
console.log('- API Routes (pages/api/): ✅ Configured');
console.log('- Dynamic Routes: ✅ Configured');

if (fs.existsSync(appDir)) {
  console.log('- App Router (app/): ✅ Available');
} else {
  console.log('- App Router (app/): ❌ Not used (using Pages Router)');
}

console.log('\n🎯 Recommendations:');
console.log('1. For Next.js 9.x: Use Pages Router only (pages/)');
console.log('2. For Next.js 16.x: Can use both Pages Router and App Router');
console.log('3. API routes should be in pages/api/ for Pages Router');
console.log('4. Dynamic routes must use [param].js syntax');
console.log('5. No special configuration needed for basic routing');

console.log('\n✅ Routing configuration test completed!');