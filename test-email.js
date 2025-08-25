const EmailService = require('./emailService');
require('dotenv').config();

async function testEmailService() {
    console.log('Testing Email Service...\n');
    
    const emailService = new EmailService();
    
    // Test connection
    console.log('1. Testing email connection...');
    const isConnected = await emailService.verifyConnection();
    console.log('Connection status:', isConnected ? '✅ Connected' : '❌ Failed');
    
    if (!isConnected) {
        console.log('Cannot proceed with email tests - connection failed');
        return;
    }
    
    // Test text email
    console.log('\n2. Testing text email...');
    const textResult = await emailService.sendTextEmail(
        'test@example.com', // Replace with actual test email
        'Test Email from Backend',
        'This is a test email sent from the Node.js backend service.\n\nIf you received this, the email service is working correctly!'
    );
    
    console.log('Text email result:', textResult.success ? '✅ Success' : '❌ Failed');
    if (!textResult.success) {
        console.log('Error:', textResult.error);
    }
    
    // Test HTML email
    console.log('\n3. Testing HTML email...');
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { background-color: #007bff; color: white; padding: 20px; text-align: center; }
                .content { margin: 20px 0; }
                .footer { margin-top: 30px; font-size: 12px; color: #666; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Test Email from Backend</h1>
            </div>
            <div class="content">
                <p>This is a <strong>test HTML email</strong> sent from the Node.js backend service.</p>
                <p>If you received this, the email service is working correctly!</p>
            </div>
            <div class="footer">
                <p>Sent from Email Backend Service</p>
            </div>
        </body>
        </html>
    `;
    
    const htmlResult = await emailService.sendHtmlEmail(
        'test@example.com', // Replace with actual test email
        'Test HTML Email from Backend',
        htmlContent
    );
    
    console.log('HTML email result:', htmlResult.success ? '✅ Success' : '❌ Failed');
    if (!htmlResult.success) {
        console.log('Error:', htmlResult.error);
    }
    
    console.log('\n4. Testing complete!');
    console.log('Summary:');
    console.log('- Connection:', isConnected ? '✅' : '❌');
    console.log('- Text Email:', textResult.success ? '✅' : '❌');
    console.log('- HTML Email:', htmlResult.success ? '✅' : '❌');
    
    if (isConnected && textResult.success && htmlResult.success) {
        console.log('\n🎉 All tests passed! Email service is working correctly.');
    } else {
        console.log('\n⚠️  Some tests failed. Check your email configuration.');
    }
}

// Run the test
testEmailService().catch(console.error);
