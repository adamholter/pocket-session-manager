import { NextRequest, NextResponse } from 'next/server';

// Set your password via environment variable: SESSION_PASSWORD
const PASSWORD = process.env.SESSION_PASSWORD || 'change-me-please';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (password === PASSWORD) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
