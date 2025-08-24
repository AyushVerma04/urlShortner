const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const urlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortCode: { type: String, required: true, unique: true },
  visitCount: { type: Number, default: 0 },
});

const Url = mongoose.model('Url', urlSchema);

// Helper to generate short code
function generateShortCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

app.post('/api/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  if (!originalUrl) return res.status(400).json({ error: 'No URL provided' });
  let shortCode;
  let exists = true;
  while (exists) {
    shortCode = generateShortCode();
    exists = await Url.findOne({ shortCode });
  }
  const url = new Url({ originalUrl, shortCode });
  await url.save();
  res.json({ shortUrl: `${req.protocol}://${req.get('host')}/${shortCode}` });
});

app.get('/:shortcode', async (req, res) => {
  const { shortcode } = req.params;
  const url = await Url.findOne({ shortCode: shortcode });
  if (!url) return res.status(404).send('URL not found');
  url.visitCount++;
  await url.save();
  res.redirect(url.originalUrl);
});

app.get('/api/admin/urls', async (req, res) => {
  const urls = await Url.find();
  res.json(urls);
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
