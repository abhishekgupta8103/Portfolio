import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import { validContact, validProject, validText } from './validation.js';

const required = ['MONGODB_URI', 'JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}
if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters');
}
if (process.env.ADMIN_PASSWORD.length < 12) {
  throw new Error('ADMIN_PASSWORD must contain at least 12 characters');
}

const app = express();
const port = Number(process.env.PORT || 8080);
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Authorization', 'Content-Type']
}));
app.use(express.json({ limit: '16kb' }));

const mongoJson = {
  virtuals: true,
  transform(_document, result) {
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result;
  }
};

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 150, trim: true },
  status: { type: String, required: true, maxlength: 200, trim: true },
  summary: { type: String, required: true, maxlength: 500, trim: true },
  overview: { type: String, maxlength: 3000, default: '' },
  problemStatement: { type: String, maxlength: 3000, default: '' },
  solution: { type: String, maxlength: 3000, default: '' },
  architecture: { type: String, maxlength: 3000, default: '' },
  techDecisions: { type: String, maxlength: 3000, default: '' },
  challenges: { type: String, maxlength: 3000, default: '' },
  features: { type: [{ type: String, maxlength: 100 }], default: [] },
  technologies: { type: [{ type: String, maxlength: 100 }], default: [] },
  imageUrl: { type: String, maxlength: 500, default: '' },
  githubUrl: { type: String, maxlength: 500, default: '' },
  liveDemoUrl: { type: String, maxlength: 500, default: '' },
  visible: { type: Boolean, default: true }
}, { timestamps: true, toJSON: mongoJson });

const contactSchema = new mongoose.Schema({
  referenceId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true, maxlength: 100, trim: true },
  email: { type: String, required: true, maxlength: 254, trim: true },
  subject: { type: String, required: true, maxlength: 150, trim: true },
  message: { type: String, required: true, maxlength: 2000, trim: true },
  read: { type: Boolean, default: false }
}, { timestamps: true, toJSON: mongoJson });

const visitorSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, maxlength: 100 },
  route: { type: String, maxlength: 100, default: '/' },
  deviceCategory: { type: String, maxlength: 50, default: 'Unknown' },
  browserCategory: { type: String, maxlength: 50, default: 'Unknown' },
  timezone: { type: String, maxlength: 80, default: 'Unknown' }
}, { timestamps: { createdAt: 'visitedAt', updatedAt: false } });

const Project = mongoose.model('Project', projectSchema);
const ContactMessage = mongoose.model('ContactMessage', contactSchema);
const VisitorLog = mongoose.model('VisitorLog', visitorSchema);

const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);

function requireAdmin(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (req.admin.role !== 'admin') return res.status(403).json({ message: 'Administrator access required' });
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.CONTACT_EMAIL_TO);
}

async function sendContactNotification(message) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
  });
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: process.env.CONTACT_EMAIL_TO,
    replyTo: message.email,
    subject: `Portfolio contact: ${message.subject}`,
    text: `From: ${message.fullName} <${message.email}>\nReference: ${message.referenceId}\n\n${message.message}`
  });
}

app.get('/api/health', (_req, res) => res.json({ status: 'UP' }));

app.get('/api/projects', async (_req, res, next) => {
  try {
    res.json(await Project.find({ visible: true }).sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

app.post('/api/contact', contactLimiter, async (req, res, next) => {
  const { fullName, email, subject, message } = req.body || {};
  if (!validContact(req.body)) {
    return res.status(400).json({ message: 'Please provide valid contact details and a message between 10 and 2000 characters.' });
  }
  try {
    const saved = await ContactMessage.create({
      referenceId: `AG-${randomUUID().slice(0, 8).toUpperCase()}`,
      fullName: fullName.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim()
    });
    let notificationStatus = 'not_configured';
    if (emailConfigured()) {
      try {
        await sendContactNotification(saved);
        notificationStatus = 'sent';
      } catch (error) {
        notificationStatus = 'failed';
        console.error('Contact notification email failed:', error.message);
      }
    }
    return res.status(201).json({ message: 'Message saved', referenceId: saved.referenceId, notificationStatus });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/analytics/visit', async (req, res, next) => {
  const { sessionId, route = '/', deviceCategory = 'Unknown', browserCategory = 'Unknown', timezone = 'Unknown' } = req.body || {};
  if (!validText(sessionId, 1, 100)) return res.status(400).json({ message: 'Invalid session identifier' });
  try {
    await VisitorLog.updateOne(
      { sessionId: sessionId.trim() },
      { $setOnInsert: { route, deviceCategory, browserCategory, timezone } },
      { upsert: true, runValidators: true }
    );
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

app.get('/api/analytics/stats', async (_req, res, next) => {
  try {
    return res.json({ totalViews: await VisitorLog.countDocuments() });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};
  const usernameMatches = typeof username === 'string'
    && username.length <= 100
    && username === process.env.ADMIN_USERNAME;
  const passwordMatches = typeof password === 'string'
    && await bcrypt.compare(password, adminPasswordHash);
  if (!usernameMatches || !passwordMatches) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }
  const token = jwt.sign({ sub: process.env.ADMIN_USERNAME, role: 'admin' }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '24h'
  });
  return res.json({ token });
});

app.use('/api/admin', requireAdmin);

app.get('/api/admin/dashboard', async (_req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [totalVisits, todayVisits, totalMessages, totalProjects] = await Promise.all([
      VisitorLog.countDocuments(),
      VisitorLog.countDocuments({ visitedAt: { $gte: today } }),
      ContactMessage.countDocuments(),
      Project.countDocuments()
    ]);
    return res.json({ totalVisits, todayVisits, totalMessages, totalProjects });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/admin/messages', async (_req, res, next) => {
  try {
    return res.json(await ContactMessage.find().sort({ createdAt: -1 }));
  } catch (error) {
    return next(error);
  }
});

app.put('/api/admin/messages/:id/read', async (req, res, next) => {
  try {
    const result = await ContactMessage.findByIdAndUpdate(req.params.id, { read: true });
    return result ? res.status(204).end() : res.status(404).json({ message: 'Message not found' });
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/admin/messages/:id', async (req, res, next) => {
  try {
    const result = await ContactMessage.findByIdAndDelete(req.params.id);
    return result ? res.status(204).end() : res.status(404).json({ message: 'Message not found' });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/admin/projects', async (req, res, next) => {
  if (!validProject(req.body)) return res.status(400).json({ message: 'Project title, status, and summary are required and must be within length limits.' });
  try {
    return res.status(201).json(await Project.create(req.body));
  } catch (error) {
    return next(error);
  }
});

app.put('/api/admin/projects/:id', async (req, res, next) => {
  if (!validProject(req.body)) return res.status(400).json({ message: 'Project title, status, and summary are required and must be within length limits.' });
  try {
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    return updated ? res.json(updated) : res.status(404).json({ message: 'Project not found' });
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/admin/projects/:id', async (req, res, next) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    return deleted ? res.status(204).end() : res.status(404).json({ message: 'Project not found' });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error('API request failed:', error.message);
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'The submitted data is invalid.' });
  }
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that value already exists.' });
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`Portfolio API listening on http://localhost:${port}`));
