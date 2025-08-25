const fs = require('fs');
const path = require('path');

console.log('🔍 Checking Email Configuration...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
    console.log('❌ .env file not found!');
    console.log('Please create a .env file with your email configuration.');
    process.exit(1);
}

// Read .env file
const envContent = fs.readFileSync(envPath, 'utf8');
const envLines = envContent.split('\n');

console.log('📋 Current .env configuration:');
console.log('='.repeat(50));

let hasEmailHost = false;
let hasEmailUser = false;
let hasEmailPass = false;
let hasEmailFrom = false;

envLines.forEach(line => {
    if (line.trim() && !line.startsWith('#')) {
        const [key, value] = line.split('=');
        if (key && value) {
            console.log(`${key}=${key.includes('PASS') ? '***' : value}`);
            
            if (key === 'EMAIL_HOST') hasEmailHost = true;
            if (key === 'EMAIL_USER') hasEmailUser = true;
            if (key === 'EMAIL_PASS') hasEmailPass = true;
            if (key === 'EMAIL_FROM') hasEmailFrom = true;
        }
    }
});

console.log('='.repeat(50));
console.log('\n✅ Configuration Check:');

if (hasEmailHost) console.log('✓ EMAIL_HOST is set');
else console.log('✗ EMAIL_HOST is missing');

if (hasEmailUser) console.log('✓ EMAIL_USER is set');
else console.log('✗ EMAIL_USER is missing');

if (hasEmailPass) console.log('✓ EMAIL_PASS is set');
else console.log('✗ EMAIL_PASS is missing');

if (hasEmailFrom) console.log('✓ EMAIL_FROM is set');
else console.log('✗ EMAIL_FROM is missing');

console.log('\n📝 Next Steps:');
if (!hasEmailHost || !hasEmailUser || !hasEmailPass || !hasEmailFrom) {
    console.log('1. Update your .env file with the missing values');
    console.log('2. Follow the Gmail setup guide in GMAIL_SETUP_GUIDE.md');
    console.log('3. Run this check again to verify');
} else {
    console.log('1. Your configuration looks complete!');
    console.log('2. Run: node quick-test.js to test the connection');
    console.log('3. Then run: npm start to start the server');
}

console.log('\n💡 Tip: Make sure to use an App Password, not your regular Gmail password!');
