import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { withAuth } from '@/lib/auth';

const execAsync = promisify(exec);

export const DELETE = withAuth(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const { id } = params;

    if (id.startsWith('tty-')) {
      // Kill TTY session by PID
      const pid = id.replace('tty-', '');
      if (!/^\d+$/.test(pid)) {
        return NextResponse.json({ error: 'Invalid session ID' }, { status: 400 });
      }
      await execAsync(`kill ${pid} 2>/dev/null || true`);
    } else {
      return NextResponse.json({ error: 'Invalid session ID' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Session killed' });
  } catch (error: any) {
    console.error('Error killing session:', error);
    return NextResponse.json(
      { error: 'Failed to kill session', details: error.message },
      { status: 500 }
    );
  }
});
