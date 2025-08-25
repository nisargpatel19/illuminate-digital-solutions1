const http = require('http');

console.log('🧪 Testing Server Connection...\n');

// Test the health endpoint
const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/health',
  method: 'GET',
  timeout: 5000
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('✅ Server is running!');
      console.log('Health check response:', response);
      
      if (response.status === 'OK') {
        console.log('\n🎉 Server is working correctly!');
        console.log('Next: Test email functionality by submitting the contact form');
      }
    } catch (error) {
      console.log('❌ Could not parse server response:', error.message);
    }
  });
});

req.on('error', (error) => {
  console.log('❌ Server connection failed:', error.message);
  console.log('\nMake sure:');
  console.log('1. The server is running with: npm start');
  console.log('2. Port 3000 is not blocked');
  console.log('3. The server started without errors');
});

req.on('timeout', () => {
  console.log('❌ Server connection timeout');
  console.log('The server might not be running on port 3000');
  req.destroy();
});

req.end();
