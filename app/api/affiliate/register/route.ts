import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Generates a random lowercase hex string of `length` characters.
 */
function randomHex(length: number): string {
  return Array.from({ length }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

/**
 * Derives the base prefix from the user's name:
 * – takes the first 6 alphanumeric characters, uppercased.
 * – falls back to 'AFFIL' if the name is very short.
 */
function buildPrefix(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return clean.slice(0, 6).padEnd(4, 'X'); // at least 4 chars
}

/**
 * Tries to generate a unique affiliate code.
 * Format: <PREFIX>-<4-char hex>  e.g. AHMED-A3F1
 * Retries up to `maxAttempts` times on collision.
 */
async function generateUniqueCode(name: string, maxAttempts = 10): Promise<string> {
  const prefix = buildPrefix(name);

  for (let i = 0; i < maxAttempts; i++) {
    const suffix = randomHex(4).toUpperCase();
    const code = `${prefix}-${suffix}`;

    const existing = await prisma.affiliate.findUnique({
      where: { affiliateCode: code },
      select: { id: true },
    });

    if (!existing) return code;
  }

  throw new Error('Could not generate a unique affiliate code after multiple attempts.');
}

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------
export async function POST(req: NextRequest) {
  try {
    // 1. Auth check
    const session = await auth();
    if (!session?.user?.id) {
      return errorResponse('Unauthorized. Please sign in to register as an affiliate.', 401);
    }

    const userId = session.user.id;

    // 2. Check for existing affiliate record
    const existing = await prisma.affiliate.findUnique({
      where: { userId },
      select: { id: true, affiliateCode: true },
    });

    if (existing) {
      return successResponse(existing, 200);
    }

    // 3. Parse & validate body
    const body = await req.json();

    const {
      fullName,
      email,
      phone,
      city,
      promotionChannels,   // string[]
      promotionDescription,
      bankAccountName,
      bankName,
      accountNumber,
      iban,
    } = body as {
      fullName?: string;
      email?: string;
      phone?: string;
      city?: string;
      promotionChannels?: string[];
      promotionDescription?: string;
      bankAccountName?: string;
      bankName?: string;
      accountNumber?: string;
      iban?: string;
    };

    if (!fullName || typeof fullName !== 'string' || fullName.trim() === '') {
      return errorResponse('fullName is required.', 400);
    }

    if (!email || typeof email !== 'string' || email.trim() === '') {
      return errorResponse('email is required.', 400);
    }

    // 4. Generate unique affiliate code
    const affiliateCode = await generateUniqueCode(fullName.trim());

    // 5. Determine if bank details are complete
    const bankDetailsComplete =
      typeof bankAccountName === 'string' && bankAccountName.trim() !== '' &&
      typeof bankName === 'string' && bankName.trim() !== '' &&
      typeof accountNumber === 'string' && accountNumber.trim() !== '';

    // 6. Create the affiliate record
    const affiliate = await prisma.affiliate.create({
      data: {
        userId,
        affiliateCode,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone?.trim() ?? null,
        city: city?.trim() ?? null,
        promotionChannels: Array.isArray(promotionChannels) ? promotionChannels : [],
        promotionDescription: promotionDescription?.trim() ?? null,
        bankAccountName: bankAccountName?.trim() ?? null,
        bankName: bankName?.trim() ?? null,
        accountNumber: accountNumber?.trim() ?? null,
        iban: iban?.trim() ?? null,
        bankDetailsComplete,
        status: 'ACTIVE',
      },
    });

    return successResponse(affiliate, 201);
  } catch (error: unknown) {
    console.error('[POST /api/affiliate/register] FATAL ERROR:', error);
    const message = error instanceof Error ? error.stack || error.message : String(error);
    return errorResponse(`Server Error: ${message}`, 500);
  }
}
