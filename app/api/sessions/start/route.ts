import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { withAuth } from '@/lib/auth';

const execAsync = promisify(exec);

export const POST = withAuth(async (request: NextRequest) => {
  try {
    const { type, project } = await request.json();

    if (!type || !project) {
      return NextResponse.json({ error: 'Missing type or project' }, { status: 400 });
    }

    // Expand ~ to home directory
    const homeDir = process.env.HOME;
    const expandedProject = homeDir ? project.replace(/^~/, homeDir) : project;

    // Use osascript to open a new Terminal tab with the command
    const cmd = type === 'codex' ? 'codex' : 'claude';

    // Quote the path for the shell, then escape it for the AppleScript string literal.
    const shellQuoted = `'${String(expandedProject).replace(/'/g, "'\\''")}'`;
    const appleQuoted = shellQuoted.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

    const appleScript = `
      tell application "Terminal"
        activate
        tell application "System Events" to keystroke "t" using command down
        delay 0.5
        do script "cd ${appleQuoted} && ${cmd}" in front window
      end tell
    `;

    await execAsync(`osascript -e '${appleScript.replace(/'/g, "'\\''")}'`);

    return NextResponse.json({
      success: true,
      message: `Started ${type} session for ${expandedProject}`,
    });
  } catch (error: any) {
    console.error('Error starting session:', error);
    return NextResponse.json(
      { error: 'Failed to start session', details: error.message },
      { status: 500 }
    );
  }
});
