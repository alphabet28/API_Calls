// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// middleware
app.use(cors());            // enable CORS for requests
app.use(express.json());    // parse JSON bodies

// config (use env vars with sensible defaults)
const PORT = process.env.PORT || 3000;
const USER_ID = process.env.USER_ID || 'john_doe_17091999';
const EMAIL = process.env.EMAIL || 'john@xyz.com';
const ROLL = process.env.ROLL || 'ABCD123';

// GET /bfhl - returns operation_code
app.get('/bfhl', (req, res) => {
  return res.json({ operation_code: 1 });
});

// POST /bfhl - accepts { data: [...] } and returns filtered response
app.post('/bfhl', (req, res) => {
  const { data } = req.body;
  if (!Array.isArray(data)) {
    return res.status(400).json({ is_success: false, message: 'body.data must be an array' });
  }

  const numbers = [];
  const alphabets = [];

  for (const item of data) {
    // Detect numbers (numeric or numeric-string)
    if (typeof item === 'number' || (typeof item === 'string' && item.trim() !== '' && !isNaN(item))) {
      numbers.push(Number(item));
      continue;
    }

    // Detect alphabetic strings (letters only)
    if (typeof item === 'string' && /^[A-Za-z]+$/.test(item)) {
      alphabets.push(item);
      continue;
    }

    // otherwise ignore the item (or you can push to an `others` array if you want)
  }

  // find highest lowercase alphabet (single-character lowercase letters only)
  const lowercaseChars = alphabets.filter(a => a.length === 1 && /^[a-z]$/.test(a));
  const highestLowercaseAlphabet = lowercaseChars.length
    ? [lowercaseChars.reduce((a, b) => (a > b ? a : b))]
    : [];

  return res.json({
    is_success: true,
    user_id: USER_ID,
    email: EMAIL,
    roll_number: ROLL,
    numbers,
    alphabets,
    highest_lowercase_alphabet: highestLowercaseAlphabet
  });
});

// health check
app.get('/', (req, res) => res.send('Bajaj Finserv Health API is up'));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});