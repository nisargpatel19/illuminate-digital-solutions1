const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();
const EmailService = require('./emailService');

const app = express();
const PORT = process.env.PORT || 3000;
const emailService = new EmailService();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Email service is running' });
});

// Send text email endpoint
app.post('/send-email/text', async (req, res) => {
    try {
        const { to, subject, text } = req.body;
        
        if (!to || !subject || !text) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: to, subject, or text' 
            });
        }

        const result = await emailService.sendTextEmail(to, subject, text);
        
        if (result.success) {
            res.status(200).json({ 
                success: true, 
                message: 'Email sent successfully', 
                messageId: result.messageId 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                error: result.error 
            });
        }
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Internal server error' 
        });
    }
});

// Send HTML email endpoint
app.post('/send-email/html', async (req, res) => {
    try {
        const { to, subject, html } = req.body;
        
        if (!to || !subject || !html) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: to, subject, or html' 
            });
        }

        const result = await emailService.sendHtmlEmail(to, subject, html);
        
        if (result.success) {
            res.status(200).json({ 
                success: true, 
                message: 'Email sent successfully', 
                messageId: result.messageId 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                error: result.error 
            });
        }
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Internal server error' 
        });
    }
});

// Verify email connection endpoint
app.get('/verify-connection', async (req, res) => {
    try {
        const isConnected = await emailService.verifyConnection();
        
        if (isConnected) {
            res.status(200).json({ 
                success: true, 
                message: 'Email connection verified successfully' 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                error: 'Email connection verification failed' 
            });
        }
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Internal server error' 
        });
    }
});

// Start the server
app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
    
    // Verify email connection on startup
    const isConnected = await emailService.verifyConnection();
    if (!isConnected) {
        console.warn('Warning: Email server connection could not be verified');
    }
});
