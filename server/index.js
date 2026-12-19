import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { z } from 'zod';
import { products } from '../src/data/products.js';
import { connectDB } from './db.js';
import CustomDesign from './models/CustomDesign.js';
import Session from './models/Session.js';
import User from './models/User.js';
import WishlistItem from './models/WishlistItem.js';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const port = Number(process.env.PORT || 3001);
const isProduction = process.env.NODE_ENV === 'production';
const cookieName = 'tiny_treats_session';
const sessionDuration = 7 * 24 * 60 * 60 * 1000;
const productIds = new Set(products.map((product) => product.id));
const proxyHops = process.env.TRUST_PROXY_HOPS;

if (proxyHops) {
  const hopCount = Number(proxyHops);
  if (!Number.isInteger(hopCount) || hopCount < 1) {
    throw new Error('TRUST_PROXY_HOPS must be a positive integer.');
  }
  app.set('trust proxy', hopCount);
}

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: isProduction ? undefined : false,
  crossOriginEmbedderPolicy: false,
}));
app.use(express.json({ limit: '10kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in a little while.' },
});

app.use('/api', (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return res.status(403).json({ error: 'Request origin is required.' });
  try {
    const parsedOrigin = new URL(origin);
    const allowed = isProduction
      ? parsedOrigin.protocol === 'https:' && parsedOrigin.host === req.get('host')
      : parsedOrigin.origin === 'http://localhost:5173';
    if (!allowed) return res.status(403).json({ error: 'Request origin is not allowed.' });
  } catch {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
});

function digest(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function setSessionCookie(res, token) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    path: '/api',
    maxAge: sessionDuration,
  });
}

async function getAuthenticatedUser(req) {
  const token = req.cookies?.[cookieName];
  if (!token) return null;
  const session = await Session.findOne({
    tokenHash: digest(token),
    expiresAt: { $gt: new Date() },
  }).populate('userId', 'username email phone');
  const user = session?.userId;
  if (!user) return null;
  return { id: user._id.toString(), username: user.username, email: user.email, phone: user.phone };
}

app.use((req, _res, next) => {
  const cookieHeader = req.headers.cookie || '';
  const cookie = cookieHeader.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));
  req.cookies = {};
  if (cookie) {
    try {
      req.cookies[cookieName] = decodeURIComponent(cookie.slice(cookieName.length + 1));
    } catch {
      req.cookies[cookieName] = '';
    }
  }
  next();
});

async function requireUser(req, res, next) {
  const user = await getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Please log in to continue.' });
  req.user = user;
  next();
}

const credentialsSchema = z.object({
  username: z.string().trim().min(2).max(40),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(24),
  password: z.string().min(8).max(72)
    .regex(/[a-z]/, 'Password must include a lowercase letter.')
    .regex(/[A-Z]/, 'Password must include an uppercase letter.')
    .regex(/[0-9]/, 'Password must include a number.')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'Password must be no longer than 72 bytes.'),
});
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72)
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'The email or password is incorrect.'),
});

function validationError(res, result) {
  return res.status(400).json({ error: result.error.issues[0]?.message || 'Please check your details.' });
}

async function createSession(userId, res) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + sessionDuration);
  await Session.create({ tokenHash: digest(token), userId, expiresAt });
  setSessionCookie(res, token);
}

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const result = credentialsSchema.safeParse(req.body);
  if (!result.success) return validationError(res, result);
  const { username, email, phone, password } = result.data;
  try {
    const user = await User.create({
      username,
      email: email.toLowerCase(),
      phone,
      passwordHash: bcrypt.hashSync(password, 12),
    });
    await createSession(user._id, res);
    return res.status(201).json({
      user: { id: user._id.toString(), username, email: user.email, phone },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }
    console.error('Registration failed:', error);
    return res.status(500).json({ error: 'We could not create your account. Please try again.' });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) return validationError(res, result);
  const email = result.data.email.toLowerCase();
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !bcrypt.compareSync(result.data.password, user.passwordHash)) {
    return res.status(401).json({ error: 'The email or password is incorrect.' });
  }
  await createSession(user._id, res);
  return res.json({ user: { id: user._id.toString(), username: user.username, email: user.email, phone: user.phone } });
});

app.get('/api/auth/me', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) return res.json({ user: null });
  return res.json({ user });
});

app.post('/api/auth/logout', async (req, res) => {
  const token = req.cookies?.[cookieName];
  if (token) await Session.deleteOne({ tokenHash: digest(token) });
  res.clearCookie(cookieName, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    path: '/api',
  });
  return res.json({ success: true });
});

app.get('/api/wishlist', requireUser, async (req, res) => {
  const items = await WishlistItem.find({ userId: req.user.id })
    .sort({ createdAt: 1 }).select('productId -_id').lean();
  return res.json({ items: items.map((item) => item.productId) });
});

const wishlistSchema = z.object({ productId: z.string().min(1).max(80) });
app.post('/api/wishlist', requireUser, async (req, res) => {
  const result = wishlistSchema.safeParse(req.body);
  if (!result.success) return validationError(res, result);
  if (!productIds.has(result.data.productId)) return res.status(400).json({ error: 'This item is no longer available.' });
  await WishlistItem.updateOne(
    { userId: req.user.id, productId: result.data.productId },
    { $setOnInsert: { userId: req.user.id, productId: result.data.productId } },
    { upsert: true },
  );
  return res.status(201).json({ success: true });
});

app.delete('/api/wishlist/:productId', requireUser, async (req, res) => {
  if (req.params.productId.length > 80) return res.status(400).json({ error: 'Invalid product.' });
  await WishlistItem.deleteOne({ userId: req.user.id, productId: req.params.productId });
  return res.json({ success: true });
});

const designSelectionsSchema = z.object({
  giftType: z.enum(['luxury-box', 'traditional-basket', 'glass-vase', 'gift-bag']),
  flowers: z.array(z.enum(['roses', 'lilies', 'orchids', 'tulips', 'carnations', 'sunflowers'])).max(6),
  style: z.enum(['hand-tied', 'cascade', 'round', 'posy', 'box-arrangement']),
  primaryColor: z.enum(['pastel-pink', 'ruby-red', 'sunset-orange', 'pure-white', 'royal-blue']),
  secondaryColor: z.enum(['pastel-pink', 'ruby-red', 'sunset-orange', 'pure-white', 'royal-blue']),
  wrapping: z.enum(['burlap', 'satin-silk', 'gold-foil', 'cellophane']),
  extras: z.array(z.enum(['fairy-lights', 'scented-candle', 'mini-teddy', 'foil-balloons', 'chocolates'])).max(5),
});
const customDesignSchema = z.object({
  title: z.string().trim().min(1).max(180),
  selections: designSelectionsSchema,
  note: z.string().max(300),
  estimate: z.number().finite().min(0).max(10000),
});

app.get('/api/designs', requireUser, async (req, res) => {
  const records = await CustomDesign.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  const designs = records.map(({ _id, userId, __v, ...design }) => ({
    ...design,
    id: _id.toString(),
    createdAt: design.createdAt.toISOString(),
  }));
  return res.json({ designs });
});

app.post('/api/designs', requireUser, async (req, res) => {
  const result = customDesignSchema.safeParse(req.body);
  if (!result.success) return validationError(res, result);
  const design = result.data;
  const saved = await CustomDesign.create({ ...design, userId: req.user.id });
  return res.status(201).json({
    design: { ...design, id: saved._id.toString(), createdAt: saved.createdAt.toISOString() },
  });
});

app.put('/api/designs/:id', requireUser, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid design.' });
  const result = customDesignSchema.safeParse(req.body);
  if (!result.success) return validationError(res, result);
  const updated = await CustomDesign.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    result.data,
    { new: true, runValidators: true },
  ).lean();
  if (!updated) return res.status(404).json({ error: 'Saved design not found.' });
  const { _id, userId, __v, ...design } = updated;
  return res.json({
    design: { ...design, id: _id.toString(), createdAt: design.createdAt.toISOString() },
  });
});

app.delete('/api/designs/:id', requireUser, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid design.' });
  await CustomDesign.deleteOne({ _id: req.params.id, userId: req.user.id });
  return res.json({ success: true });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'That page could not be found.' }));

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error('Request failed:', error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  return res.status(status).json({
    error: status >= 500 ? 'The server could not complete the request.' : 'The request could not be processed.',
  });
});

if (isProduction) {
  const clientDir = path.resolve(rootDir, '..', 'dist');
  app.use(express.static(clientDir, { index: false, maxAge: '1y', immutable: true }));
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(clientDir, 'index.html')));
}

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`TinyTreats API listening on http://localhost:${port}`);
  });
}

startServer().catch(async (error) => {
  console.error('TinyTreats API startup failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
