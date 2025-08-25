// Quick test to verify email service functionality
const EmailService = require('./emailService');
require('dotenv').config();

console.log('Testing Email Service Configuration...\n');

// Check if environment variables are set
console.log('Environment Variables Check:');
console.log('EMAIL_HOST:', process.env.EMAIL_HOST || 'Not set');
console.log('EMAIL_USER:', process.env.EMAIL_USER || 'Not set');
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '*** (set)' : 'Not set');
console.log('EMAIL_FROM:', process.env.EMAIL_FROM || 'Not set');
console.log('');

// Test email service instantiation
try {
    const emailService = new EmailService();
    console.log('✅ EmailService instantiated successfully');
    
    // Test connection
    emailService.verifyConnection()
        .then(isConnected => {
            console.log('Connection test:', isConnected ? '✅ Connected' : '❌ Failed');
            
            if (isConnected) {
                console.log('\n🎉 Email service is configured correctly!');
                console.log('\nNext steps:');
                console.log('1. Update .env file with your actual email credentials');
                console.log('2. Run: npm start (to start the server)');
                console.log('3. Test the contact form on your website');
            } else {
                console.log('\n⚠️  Email configuration needs attention:');
                console.log('- Check your .env file settings');
                console.log('- Verify email credentials');
                console.log('- Ensure your email provider allows SMTP access');
            }
        })
        .catch(error => {
            console.log('❌ Connection test failed:', error.message);
        });
} catch (error) {
    console.log('❌ EmailService instantiation failed:', error.message);
}
