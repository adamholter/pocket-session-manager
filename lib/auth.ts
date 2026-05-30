import { NextRequest, NextResponse } from 'next/server';

const PASSWORD = process.env.SESSION_PASSWORD || 'change-me-please';

export function withAuth(handler: (request: NextRequest, ...args: any[]) => Promise<NextResponse>) {
  return async (request: NextRequest, ...args: any[]) => {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || authHeader !== `Bearer ${PASSWORD}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return handler(request, ...args);
  };
}
