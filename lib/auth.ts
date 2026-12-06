import { NextRequest, NextResponse } from 'next/server';

const PASSWORD = process.env.SESSION_PASSWORD;

export function withAuth(handler: (request: NextRequest, ...args: any[]) => Promise<NextResponse>) {
  return async (request: NextRequest, ...args: any[]) => {
    const authHeader = request.headers.get('authorization');

    // Fail closed: no password configured (or the old placeholder) means no access.
    if (!PASSWORD || PASSWORD.startsWith('change-me') || !authHeader || authHeader !== `Bearer ${PASSWORD}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return handler(request, ...args);
  };
}
