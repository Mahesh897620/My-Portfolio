const functions = require('firebase-functions');
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

// Enable CORS for all origins (adjust in production as needed)
app.use(cors({ origin: true }));
app.use(express.json({ limit: '10mb' }));

/**
 * Proxy function that forwards requests to Anthropic API
 * 
 * This allows the frontend to call /api/anthropic without exposing the API key
 * The API key is stored securely in Firebase Functions environment variables
 * 
 * Usage from frontend:
 * fetch('/api/anthropic', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({ messages: [...] })
 * })
 */
app.post('/api/anthropic', async (req, res) => {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({
        error: 'ANTHROPIC_API_KEY not configured in Firebase Functions'
      });
    }

    // Forward the request to Anthropic API
    const response = await axios.post('https://api.anthropic.com/v1/messages', req.body, {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
    });

    // Return the Anthropic response to the frontend
    res.status(200).json(response.data);
  } catch (error) {
    console.error('Error proxying to Anthropic:', error.message);
    
    // Return error details (be careful not to expose sensitive info)
    const statusCode = error.response?.status || 500;
    const errorData = error.response?.data || { error: error.message };
    
    res.status(statusCode).json(errorData);
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Export as Cloud Function
exports.api = functions.https.onRequest(app);
