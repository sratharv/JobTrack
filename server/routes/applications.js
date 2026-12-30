const express = require('express');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUSES } = Application;
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect); // every route below needs a valid JWT

const FIELDS = ['company', 'role', 'location', 'jobType', 'status', 'appliedDate', 'interviewDate', 'salary', 'jobLink', 'notes'];
const SORTS = ['appliedDate', '-appliedDate', 'company', '-company', 'status', '-status', 'interviewDate', '-interviewDate'];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function pickBody(body) {
  const out = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined) out[f] = body[f];
  });
  if (out.interviewDate === '') out.interviewDate = null;
  if (out.appliedDate === '') delete out.appliedDate;
  return out;
}

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application id' });
  }
  next();
}

// GET /api/applications/stats  -> dashboard numbers (uses MongoDB aggregation)
router.get('/stats', async (req, res, next) => {
  try {
    const uid = new mongoose.Types.ObjectId(req.user.id);
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [byStatus, monthlyRaw, upcoming] = await Promise.all([
      Application.aggregate([
        { $match: { user: uid } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Application.aggregate([
        { $match: { user: uid, appliedDate: { $gte: sixMonthsAgo } } },
        { $group: { _id: { y: { $year: '$appliedDate' }, m: { $month: '$appliedDate' } }, count: { $sum: 1 } } }
      ]),
      Application.find({
        user: uid,
        interviewDate: { $gte: startOfToday },
        status: { $in: ['Applied', 'Interview'] }
      })
        .sort('interviewDate')
        .limit(5)
        .select('company role interviewDate status')
    ]);

    const counts = {};
    STATUSES.forEach((s) => (counts[s] = 0));
    byStatus.forEach((r) => (counts[r._id] = r.count));
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const applied = total - counts.Wishlist; // wishlist = not applied yet
    const pct = (n) => (applied ? Math.round((n / applied) * 100) : 0);

    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const hit = monthlyRaw.find((r) => r._id.y === d.getFullYear() && r._id.m === d.getMonth() + 1);
      monthly.push({ label: d.toLocaleString('en-US', { month: 'short' }), count: hit ? hit.count : 0 });
    }

    res.json({
      total,
      counts,
      interviewRate: pct(counts.Interview + counts.Offer),
      offerRate: pct(counts.Offer),
      monthly,
      upcoming
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/applications?status=&q=&sort=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const sort = SORTS.includes(req.query.sort) ? req.query.sort : '-appliedDate';
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);

    const filter = { user: req.user.id };
    if (status && STATUSES.includes(status)) filter.status = status;
    if (q && q.trim()) {
      const rx = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
    }

    const [data, total] = await Promise.all([
      Application.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Application.countDocuments(filter)
    ]);

    res.json({ data, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/:id
router.get('/:id', checkId, async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.user.id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
});

// POST /api/applications
router.post('/', async (req, res, next) => {
  try {
    const app = await Application.create({ ...pickBody(req.body), user: req.user.id });
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
});

// PUT /api/applications/:id
router.put('/:id', checkId, async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.user.id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    app.set(pickBody(req.body));
    await app.save(); // save() so validation + status history hook run
    res.json(app);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/applications/:id/status   { status: "Interview" }
router.patch('/:id/status', checkId, async (req, res, next) => {
  try {
    if (!STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: 'Status must be one of: ' + STATUSES.join(', ') });
    }
    const app = await Application.findOne({ _id: req.params.id, user: req.user.id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    app.status = req.body.status;
    await app.save();
    res.json(app);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/applications/:id
router.delete('/:id', checkId, async (req, res, next) => {
  try {
    const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
