import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { withAuth } from '@/lib/auth';

const execAsync = promisify(exec);

export const POST = withAuth(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const { id } = params;
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Missing message' }, { status: 400 });
    }

    if (id.startsWith('tty-')) {
      const pid = id.replace('tty-', '');
      if (!/^\d+$/.test(pid)) {
        return NextResponse.json({ error: 'Invalid session ID' }, { status: 400 });
      }

      // Get the TTY device for this process
      const { stdout: ttyOutput } = await execAsync(`ps -p ${pid} -o tty=`);
      const tty = ttyOutput.trim();

      if (!tty || tty === '??') {
        return NextResponse.json({ error: 'Session has no TTY' }, { status: 400 });
      }

      // Write the message to the TTY device
      const escapedMessage = message.replace(/'/g, "'\\''");
      await execAsync(`echo '${escapedMessage}' > /dev/${tty}`);

      return NextResponse.json({ success: true, message: 'Message sent' });
    } else {
      return NextResponse.json({ error: 'Invalid session ID' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Error sending message:', error);
    return NextResponse.json(
      { error: 'Failed to send message', details: error.message },
      { status: 500 }
    );
  }
});
