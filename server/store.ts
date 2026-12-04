import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';

export type EnquiryType = 'wholesale' | 'bulk' | 'contact' | 'product';
export type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed';

export interface EnquiryLineItem {
  productId: string;
  productName: string;
  quantityKg: string;
}

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  type: EnquiryType;
  customerName: string;
  companyName: string;
  email: string;
  whatsapp: string;
  enquiryCategory: string;
  items: EnquiryLineItem[];
  deliveryLocation: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  emailDispatched: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminCredentialFile {
  salt: string;
  hash: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');

// Ephemeral in-memory fallback secret for HMAC session tokens when SESSION_SECRET is unset
const RUNTIME_TOKEN_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

let writeQueue: Promise<unknown> = Promise.resolve();

function serializeWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function atomicWriteJson(targetPath: string, data: unknown): Promise<void> {
  await ensureDataDir();
  const resolvedTarget = path.resolve(targetPath);
  if (!resolvedTarget.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  const tmpPath = `${resolvedTarget}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, resolvedTarget);
}

export async function readEnquiries(): Promise<EnquiryRecord[]> {
  try {
    const raw = await fs.readFile(ENQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EnquiryRecord[]) : [];
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

export async function createEnquiry(input: {
  type: EnquiryType;
  customerName: string;
  companyName: string;
  email: string;
  whatsapp: string;
  enquiryCategory: string;
  items: EnquiryLineItem[];
  deliveryLocation: string;
  message: string;
}): Promise<EnquiryRecord> {
  return serializeWrite(async () => {
    const existing = await readEnquiries();
    const now = new Date().toISOString();
    const year = new Date().getUTCFullYear();
    const seq = String(existing.length + 1).padStart(4, '0');
    const referenceCode = `ASN-${year}-${seq}`;

    const record: EnquiryRecord = {
      id: crypto.randomUUID(),
      referenceCode,
      type: input.type,
      customerName: input.customerName,
      companyName: input.companyName,
      email: input.email,
      whatsapp: input.whatsapp,
      enquiryCategory: input.enquiryCategory,
      items: input.items,
      deliveryLocation: input.deliveryLocation,
      message: input.message,
      status: 'new',
      internalNotes: '',
      emailDispatched: false,
      createdAt: now,
      updatedAt: now,
    };

    const emailDispatched = await trySendEmailNotification(record);
    record.emailDispatched = emailDispatched;

    const updated = [record, ...existing];
    await atomicWriteJson(ENQUIRIES_FILE, updated);
    return record;
  });
}

export async function updateEnquiry(
  id: string,
  patch: { status?: EnquiryStatus; internalNotes?: string },
): Promise<EnquiryRecord | null> {
  return serializeWrite(async () => {
    const existing = await readEnquiries();
    const idx = existing.findIndex((item) => item.id === id);
    if (idx === -1) {
      return null;
    }
    const current = existing[idx];
    const updatedRecord: EnquiryRecord = {
      ...current,
      status: patch.status ?? current.status,
      internalNotes: patch.internalNotes !== undefined ? patch.internalNotes : current.internalNotes,
      updatedAt: new Date().toISOString(),
    };
    existing[idx] = updatedRecord;
    await atomicWriteJson(ENQUIRIES_FILE, existing);
    return updatedRecord;
  });
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  return serializeWrite(async () => {
    const existing = await readEnquiries();
    const filtered = existing.filter((item) => item.id !== id);
    if (filtered.length === existing.length) {
      return false;
    }
    await atomicWriteJson(ENQUIRIES_FILE, filtered);
    return true;
  });
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  );
}

async function trySendEmailNotification(record: EnquiryRecord): Promise<boolean> {
  if (!isSmtpConfigured()) {
    return false;
  }

  try {
    const host = process.env.SMTP_HOST!.trim();
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER!.trim();
    const pass = process.env.SMTP_PASS!.trim();
    const recipient = (process.env.ENQUIRY_NOTIFICATION_EMAIL || 'amrutparab15@gmail.com').trim();
    const fromAddress = (process.env.SMTP_FROM || user).trim();

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const itemsSummary =
      record.items.length > 0
        ? record.items.map((item) => `- ${item.productName}: ${item.quantityKg}`).join('\n')
        : 'No specific product items selected';

    const bodyText = [
      `New ${record.type.toUpperCase()} Enquiry (${record.referenceCode})`,
      '',
      `Name: ${record.customerName}`,
      `Company: ${record.companyName || 'Not provided'}`,
      `Email: ${record.email}`,
      `WhatsApp: ${record.whatsapp}`,
      `Enquiry Category: ${record.enquiryCategory}`,
      `Delivery Location: ${record.deliveryLocation || 'Not provided'}`,
      '',
      'Requested Products:',
      itemsSummary,
      '',
      'Message:',
      record.message || 'None',
      '',
      `Recorded At: ${record.createdAt}`,
    ].join('\n');

    await transporter.sendMail({
      from: `"Amrut Sanjivani Naturals" <${fromAddress}>`,
      to: recipient,
      replyTo: record.email,
      subject: `[${record.referenceCode}] New ${record.enquiryCategory} — ${record.customerName}`,
      text: bodyText,
    });

    return true;
  } catch (err) {
    console.error('SMTP dispatch failed:', err instanceof Error ? err.message : 'Unknown error');
    return false;
  }
}

async function readAdminCredentialFile(): Promise<AdminCredentialFile | null> {
  try {
    const raw = await fs.readFile(ADMIN_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminCredentialFile>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed as AdminCredentialFile;
    }
    return null;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

export async function getAdminAuthStatus(): Promise<{
  configured: boolean;
  envPasscodeActive: boolean;
  smtpConfigured: boolean;
}> {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return {
      configured: true,
      envPasscodeActive: true,
      smtpConfigured: isSmtpConfigured(),
    };
  }
  const fileCreds = await readAdminCredentialFile();
  return {
    configured: Boolean(fileCreds),
    envPasscodeActive: false,
    smtpConfigured: isSmtpConfigured(),
  };
}

export async function bootstrapAdminPasscode(passcode: string): Promise<boolean> {
  return serializeWrite(async () => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      return false;
    }
    const existing = await readAdminCredentialFile();
    if (existing) {
      return false;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    await atomicWriteJson(ADMIN_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });
    return true;
  });
}

export async function verifyAdminPasscode(passcode: string): Promise<boolean> {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = Buffer.from(passcode, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length !== b.length) {
      return false;
    }
    return crypto.timingSafeEqual(a, b);
  }

  const fileCreds = await readAdminCredentialFile();
  if (!fileCreds) {
    return false;
  }
  const derived = crypto.scryptSync(passcode, fileCreds.salt, 64);
  const stored = Buffer.from(fileCreds.hash, 'hex');
  if (derived.length !== stored.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, stored);
}

export function issueAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 8 * 60 * 60 * 1000,
    jti: crypto.randomUUID(),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', RUNTIME_TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}
