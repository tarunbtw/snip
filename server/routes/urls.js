const express = require('express');
const router = express.Router();
const { customAlphabet } = require('nanoid');
const Url = require('../models/Url');
const { protect, optionalAuth } = require('../middleware/auth');

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 7);

// POST /api/urls/shorten — create short URL (auth optional)
router.post('/shorten', optionalAuth, async (req, res) => {
  try {
    let { url, customCode } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Ensure URL has protocol
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    let shortCode;
    if (customCode) {
      // Check if custom code is taken
      if (!/^[a-zA-Z0-9_-]+$/.test(customCode)) {
        return res.status(400).json({ error: 'Custom code can only contain letters, numbers, hyphens, and underscores' });
      }
      const existing = await Url.findOne({ shortCode: customCode });
      if (existing) {
        return res.status(400).json({ error: 'Custom short code already taken' });
      }
      shortCode = customCode;
    } else {
      shortCode = nanoid();
    }

    const urlDoc = await Url.create({
      originalUrl: url,
      shortCode,
      userId: req.userId || null,
      expiresAt: req.userId ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days for anonymous
    });

    const shortUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;

    res.status(201).json({
      id: urlDoc._id,
      originalUrl: urlDoc.originalUrl,
      shortCode: urlDoc.shortCode,
      shortUrl,
      clicks: 0,
      createdAt: urlDoc.createdAt
    });
  } catch (error) {
    console.error('Shorten error:', error);
    res.status(500).json({ error: 'Server error while creating short URL' });
  }
});

// GET /api/urls — get all URLs for current user
router.get('/', protect, async (req, res) => {
  try {
    const urls = await Url.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('-clickDetails');

    const urlsWithShortUrl = urls.map(u => ({
      id: u._id,
      originalUrl: u.originalUrl,
      shortCode: u.shortCode,
      shortUrl: `${req.protocol}://${req.get('host')}/${u.shortCode}`,
      clicks: u.clicks,
      createdAt: u.createdAt,
      expiresAt: u.expiresAt
    }));

    res.json(urlsWithShortUrl);
  } catch (error) {
    console.error('Get URLs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/urls/dashboard — aggregate dashboard metrics
router.get('/dashboard', protect, async (req, res) => {
  try {
    const urls = await Url.find({ userId: req.userId });
    
    const totalLinks = urls.length;
    const totalClicks = urls.reduce((sum, u) => sum + u.clicks, 0);
    const avgClicks = totalLinks > 0 ? Math.round((totalClicks / totalLinks) * 10) / 10 : 0;
    const activeLinks = urls.filter(u => !u.expiresAt || u.expiresAt > new Date()).length;

    // Clicks over time (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const clicksOverTime = {};
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = date.toISOString().split('T')[0];
      clicksOverTime[key] = 0;
    }

    urls.forEach(url => {
      url.clickDetails.forEach(click => {
        if (click.timestamp >= thirtyDaysAgo) {
          const key = click.timestamp.toISOString().split('T')[0];
          if (clicksOverTime[key] !== undefined) {
            clicksOverTime[key]++;
          }
        }
      });
    });

    const chartData = Object.entries(clicksOverTime).map(([date, count]) => ({
      date,
      clicks: count
    }));

    // Top performing links
    const topLinks = [...urls]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5)
      .map(u => ({
        id: u._id,
        shortCode: u.shortCode,
        originalUrl: u.originalUrl,
        clicks: u.clicks
      }));

    // Recent clicks
    const allClicks = [];
    urls.forEach(url => {
      url.clickDetails.forEach(click => {
        allClicks.push({
          ...click.toObject(),
          shortCode: url.shortCode,
          originalUrl: url.originalUrl
        });
      });
    });
    const recentClicks = allClicks
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10);

    // Browser distribution
    const browsers = {};
    const devices = {};
    urls.forEach(url => {
      url.clickDetails.forEach(click => {
        browsers[click.browser] = (browsers[click.browser] || 0) + 1;
        devices[click.device] = (devices[click.device] || 0) + 1;
      });
    });

    res.json({
      totalLinks,
      totalClicks,
      avgClicks,
      activeLinks,
      chartData,
      topLinks,
      recentClicks,
      browsers: Object.entries(browsers).map(([name, value]) => ({ name, value })),
      devices: Object.entries(devices).map(([name, value]) => ({ name, value }))
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/urls/:id/stats — detailed stats for a single URL
router.get('/:id/stats', protect, async (req, res) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, userId: req.userId });
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({
      id: url._id,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      shortUrl: `${req.protocol}://${req.get('host')}/${url.shortCode}`,
      clicks: url.clicks,
      clickDetails: url.clickDetails,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/urls/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const url = await Url.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }
    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
