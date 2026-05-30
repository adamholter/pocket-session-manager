import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { withAuth } from '@/lib/auth';

const execAsync = promisify(exec);

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const sessions = [];

    // Get all running claude and codex processes
    const { stdout: psList } = await execAsync('ps -eo pid,tty,command | grep -E "/(claude|codex)" | grep -v grep || true');

    const lines = psList.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const match = line.trim().match(/^\s*(\d+)\s+(\S+)\s+(.+)$/);
      if (match) {
        const [, pid, tty, command] = match;

        // Skip processes without a TTY (background processes)
        if (tty === '??') continue;

        // Determine if it's claude or codex
        const isCodex = command.includes('codex');
        const isClaude = command.includes('claude') && !command.includes('claude-mermaid');

        if (!isCodex && !isClaude) continue;

        // Extract working directory or project path from command
        let project = 'unknown';
        const cdMatch = command.match(/cd\s+([^\s&;]+)/);
        if (cdMatch) {
          project = cdMatch[1];
        } else {
          // Use the current working directory if available
          try {
            const { stdout: cwd } = await execAsync(`lsof -p ${pid} | grep cwd | awk '{print $9}'`);
            if (cwd.trim()) {
              project = cwd.trim();
            }
          } catch (e) {
            // Ignore
          }
        }

        sessions.push({
          id: `tty-${pid}`,
          type: isCodex ? 'codex' : 'claude-code',
          project,
          status: 'running',
          pid: parseInt(pid),
          tty,
          started: new Date().toISOString(), // Approximate
        });
      }
    }

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Error listing sessions:', error);
    return NextResponse.json({ sessions: [] });
  }
});
