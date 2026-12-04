import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  bootstrapAdminPasscode,
  createEnquiry,
  deleteEnquiry,
  getAdminAuthStatus,
  issueAdminToken,
  readEnquiries,
  updateEnquiry,
  verifyAdminPasscode,
  verifyAdminToken,
  type EnquiryLineItem,
  type EnquiryStatus,
  type EnquiryType,
} from './server/store.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_TYPES: EnquiryType[] = ['wholesale', 'bulk', 'contact', 'product'];
const ALLOWED_STATUSES: EnquiryStatus[] = ['new', 'in_review', 'quoted', 'closed'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,24}$/;

// Simple in-memory rate limit per IP for public enquiry submissions
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 25;
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'amrut-sanjivani-naturals' });
  });

  app.post('/api/enquiries', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many enquiries submitted recently. Please try again shortly.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }

    const rawType = cleanText(body.type, 24) as EnquiryType;
    const type: EnquiryType = ALLOWED_TYPES.includes(rawType) ? rawType : 'wholesale';
    const customerName = cleanText(body.customerName, 120);
    const companyName = cleanText(body.companyName, 160);
    const email = cleanText(body.email, 160);
    const whatsapp = cleanText(body.whatsapp, 30);
    const enquiryCategory = cleanText(body.enquiryCategory, 100) || 'Wholesale Quotation';
    const deliveryLocation = cleanText(body.deliveryLocation, 200);
    const message = cleanText(body.message, 2500);

    const fieldErrors: Record<string, string> = {};
    if (customerName.length < 2) {
      fieldErrors.customerName = 'Please enter your full name.';
    }
    if (!EMAIL_REGEX.test(email)) {
      fieldErrors.email = 'Please enter a valid business or personal email address.';
    }
    if (!PHONE_REGEX.test(whatsapp)) {
      fieldErrors.whatsapp = 'Please enter a valid WhatsApp / phone number with country code.';
    }
    if ((type === 'wholesale' || type === 'bulk') && deliveryLocation.length < 2) {
      fieldErrors.deliveryLocation = 'Please enter your delivery city, state, or country.';
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items: EnquiryLineItem[] = [];
    for (const entry of rawItems.slice(0, 20)) {
      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, unknown>;
        const productId = cleanText(obj.productId, 60);
        const productName = cleanText(obj.productName, 100);
        const quantityKg = cleanText(obj.quantityKg, 60);
        if (productName && quantityKg) {
          items.push({
            productId: productId || productName.toLowerCase().replace(/\s+/g, '-'),
            productName,
            quantityKg,
          });
        }
      }
    }

    if ((type === 'wholesale' || type === 'bulk' || type === 'product') && items.length === 0) {
      fieldErrors.items = 'Please select at least one product and required quantity.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    try {
      const record = await createEnquiry({
        type,
        customerName,
        companyName,
        email,
        whatsapp,
        enquiryCategory,
        items,
        deliveryLocation,
        message,
      });

      res.status(201).json({
        ok: true,
        enquiry: {
          id: record.id,
          referenceCode: record.referenceCode,
          emailDispatched: record.emailDispatched,
          createdAt: record.createdAt,
        },
      });
    } catch (err) {
      console.error('Failed to record enquiry:', err);
      res.status(500).json({ error: 'Unable to record your enquiry right now. Please try WhatsApp or email directly.' });
    }
  });

  app.get('/api/admin/status', async (_req, res) => {
    try {
      const status = await getAdminAuthStatus();
      res.json(status);
    } catch {
      res.status(500).json({ error: 'Unable to verify admin status.' });
    }
  });

  app.post('/api/admin/bootstrap', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const passcode = cleanText(body?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters long.' });
      return;
    }
    try {
      const created = await bootstrapAdminPasscode(passcode);
      if (!created) {
        res.status(409).json({ error: 'Admin passcode is already configured.' });
        return;
      }
      const token = issueAdminToken();
      res.status(201).json({ token });
    } catch {
      res.status(500).json({ error: 'Unable to save admin passcode.' });
    }
  });

  app.post('/api/admin/login', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const passcode = cleanText(body?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Please enter the admin passcode.' });
      return;
    }
    try {
      const valid = await verifyAdminPasscode(passcode);
      if (!valid) {
        res.status(401).json({ error: 'Invalid passcode.' });
        return;
      }
      const token = issueAdminToken();
      res.json({ token });
    } catch {
      res.status(500).json({ error: 'Authentication failed.' });
    }
  });

  app.get('/api/admin/enquiries', requireAdminAuth, async (req, res) => {
    try {
      const statusFilter = cleanText(req.query.status, 24);
      const searchFilter = cleanText(req.query.search, 120).toLowerCase();
      let records = await readEnquiries();

      if (statusFilter && ALLOWED_STATUSES.includes(statusFilter as EnquiryStatus)) {
        records = records.filter((item) => item.status === statusFilter);
      }
      if (searchFilter) {
        records = records.filter((item) => {
          const hay = [
            item.referenceCode,
            item.customerName,
            item.companyName,
            item.email,
            item.whatsapp,
            item.deliveryLocation,
            item.enquiryCategory,
            ...item.items.map((p) => p.productName),
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(searchFilter);
        });
      }

      res.json({ enquiries: records });
    } catch {
      res.status(500).json({ error: 'Unable to load enquiries.' });
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, async (req, res) => {
    const id = cleanText(req.params.id, 64);
    const body = req.body as Record<string, unknown> | undefined;
    const rawStatus = body?.status !== undefined ? cleanText(body.status, 24) : undefined;
    const internalNotes =
      body?.internalNotes !== undefined ? cleanText(body.internalNotes, 2000) : undefined;

    if (rawStatus !== undefined && !ALLOWED_STATUSES.includes(rawStatus as EnquiryStatus)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }

    try {
      const updated = await updateEnquiry(id, {
        status: rawStatus as EnquiryStatus | undefined,
        internalNotes,
      });
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ enquiry: updated });
    } catch {
      res.status(500).json({ error: 'Unable to update enquiry.' });
    }
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, async (req, res) => {
    const id = cleanText(req.params.id, 64);
    try {
      const deleted = await deleteEnquiry(id);
      if (!deleted) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to delete enquiry.' });
    }
  });

  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Amrut Sanjivani Naturals server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
