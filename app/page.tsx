'use client';

import { useState, useEffect } from 'react';

interface Session {
  id: string;
  type: 'claude-code' | 'codex';
  project: string;
  status: 'running' | 'stopped';
  pid?: number;
  started: string;
}

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [newSessionProject, setNewSessionProject] = useState('');
  const [newSessionType, setNewSessionType] = useState<'claude-code' | 'codex'>('claude-code');
  const [expandedSession, setExpandedSession] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    const auth = localStorage.getItem('session-manager-auth');
    const token = localStorage.getItem('session-manager-token');
    if (auth === 'authenticated' && token) {
      setAuthenticated(true);
      setAuthToken(token);
      loadSessions(token);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        localStorage.setItem('session-manager-auth', 'authenticated');
        localStorage.setItem('session-manager-token', password);
        setAuthenticated(true);
        setAuthToken(password);
        loadSessions(password);
      } else {
        alert('Incorrect password');
      }
    } catch (error) {
      alert('Authentication failed');
    }
  };

  const loadSessions = async (token?: string) => {
    const tkn = token || authToken;
    setLoading(true);
    try {
      const res = await fetch('/api/sessions', {
        headers: { 'Authorization': `Bearer ${tkn}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      } else if (res.status === 401) {
        // Auth failed, log out
        logout();
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('session-manager-auth');
    localStorage.removeItem('session-manager-token');
    setAuthenticated(false);
    setAuthToken('');
    setPassword('');
  };

  const startSession = async () => {
    if (!newSessionProject.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/sessions/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          type: newSessionType,
          project: newSessionProject,
        }),
      });

      if (res.ok) {
        setNewSessionProject('');
        await loadSessions();
      } else if (res.status === 401) {
        logout();
      } else {
        alert('Failed to start session');
      }
    } catch (error) {
      alert('Failed to start session');
    }
    setLoading(false);
  };

  const killSession = async (id: string) => {
    if (!confirm('Kill this session?')) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        await loadSessions();
      } else if (res.status === 401) {
        logout();
      }
    } catch (error) {
      alert('Failed to kill session');
    }
    setLoading(false);
  };

  const sendMessage = async (sessionId: string) => {
    if (!messageInput.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ message: messageInput }),
      });

      if (res.ok) {
        setMessageInput('');
        alert('Message sent!');
      } else if (res.status === 401) {
        logout();
      } else {
        alert('Failed to send message');
      }
    } catch (error) {
      alert('Failed to send message');
    }
    setLoading(false);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-white flex flex-col p-6">
        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-black mb-1">Session Manager</h1>
            <p className="text-sm text-gray-500">Enter password to continue</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-black bg-white"
              autoFocus
            />
            <button
              type="submit"
              className="w-full bg-black text-white py-3 rounded-lg font-medium active:bg-gray-800 transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto p-5 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-5 pt-1">
          <h1 className="text-xl font-semibold text-black">Sessions</h1>
          <div className="flex gap-2">
            <button
              onClick={() => loadSessions()}
              disabled={loading}
              className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-lg active:bg-gray-100 transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              onClick={logout}
              className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-lg active:bg-gray-100 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>

        {/* New Session */}
        <div className="mb-5 border border-gray-300 rounded-lg p-4">
          <h2 className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-3">Start New Session</h2>
          <div className="space-y-2.5">
            <select
              value={newSessionType}
              onChange={(e) => setNewSessionType(e.target.value as any)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-black bg-white text-sm"
            >
              <option value="claude-code">Claude Code</option>
              <option value="codex">Codex</option>
            </select>
            <input
              type="text"
              placeholder="Project path (e.g., ~/myproject)"
              value={newSessionProject}
              onChange={(e) => setNewSessionProject(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-black text-sm"
            />
            <button
              onClick={startSession}
              disabled={loading || !newSessionProject.trim()}
              className="w-full bg-black text-white py-2.5 rounded-lg font-medium active:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              Start Session
            </button>
          </div>
        </div>

        {/* Sessions List */}
        {loading && sessions.length === 0 && (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        )}

        {sessions.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-400">No active sessions</div>
        )}

        <div className="space-y-2.5">
          {sessions.map((session) => (
            <div key={session.id} className="border border-gray-300 rounded-lg overflow-hidden">
              <div className="p-3.5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-xs font-medium text-gray-600">
                        {session.type === 'claude-code' ? 'Claude Code' : 'Codex'}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 bg-green-50 text-green-700 rounded font-medium">
                        {session.status}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-black truncate">{session.project}</div>
                  </div>
                </div>

                {session.pid && (
                  <div className="text-xs text-gray-400 mb-2.5">PID: {session.pid}</div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => setExpandedSession(expandedSession === session.id ? null : session.id)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium active:bg-gray-100 transition-colors"
                  >
                    {expandedSession === session.id ? 'Hide' : 'Send Message'}
                  </button>
                  <button
                    onClick={() => killSession(session.id)}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-medium active:bg-red-700 transition-colors"
                  >
                    Kill
                  </button>
                </div>
              </div>

              {expandedSession === session.id && (
                <div className="border-t border-gray-300 p-3.5 bg-gray-50">
                  <div className="space-y-2.5">
                    <textarea
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Type your message here..."
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-black resize-none text-sm"
                      rows={3}
                    />
                    <button
                      onClick={() => sendMessage(session.id)}
                      disabled={!messageInput.trim() || loading}
                      className="w-full bg-black text-white py-2.5 rounded-lg font-medium active:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                      Send Message
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
