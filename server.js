require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;
const WIT_TOKEN = process.env.WIT_TOKEN;

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.send('Wit.ai TTS Backend is running');
});

// TTS Endpoint
app.post('/tts', async (req, res) => {
  try {
    const { text, voice = 'wit$Remi' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (!WIT_TOKEN) {
      return res.status(500).json({ error: 'WIT_TOKEN not configured' });
    }

    const response = await fetch(
      `https://api.wit.ai/synthesize?v=20240304`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WIT_TOKEN}`,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          q: text,
          voice: voice
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText });
    }

    // Audio stream ESP32-তে পাঠানো
    res.set({
      'Content-Type': 'audio/mpeg',
      'Transfer-Encoding': 'chunked'
    });

    response.body.pipe(res);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
