const express = require('express');
const router = express.Router();
const UAParser = require('ua-parser-js');
const Url = require('../models/Url');

// GET /:shortCode — redirect and log analytics
router.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    // Check expiration
    if (url.expiresAt && url.expiresAt < new Date()) {
      return res.status(410).json({ error: 'This short URL has expired' });
    }

    // Parse user agent for analytics
    const parser = new UAParser(req.headers['user-agent']);
    const browserInfo = parser.getBrowser();
    const osInfo = parser.getOS();
    const deviceInfo = parser.getDevice();

    // Log click details
    url.clicks += 1;
    url.clickDetails.push({
      timestamp: new Date(),
      referrer: req.headers.referer || req.headers.referrer || 'Direct',
      browser: browserInfo.name || 'Unknown',
      os: osInfo.name || 'Unknown',
      device: deviceInfo.type || 'Desktop'
    });

    await url.save();

    res.redirect(url.originalUrl);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).json({ error: 'Server error during redirect' });
  }
});

module.exports = router;
