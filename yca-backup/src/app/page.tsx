'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  KeyRound,
  ExternalLink,
  ShieldCheck,
  Rocket,
  Eye,
  EyeOff,
  Cloud,
  Server,
  Database,
  HeartHandshake,
  AlertTriangle,
} from 'lucide-react';

interface PipelineStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'done' | 'failed' | 'skipped';
  detail: string;
  ts: string;
}

interface StatusResponse {
  integrations: {
    vercel: { saved: boolean; tokenMask: string | null };
    turso: { saved: boolean; tokenMask: string | null };
    cloudflare: {
      saved: boolean;
      tokenMask: string | null;
      lastVerify: { ok: boolean; ts: string; capabilities: Record<string, boolean> } | null;
    };
  };
  volunteerUrl: string;
  pipeline: {
    ok: boolean | null;
    phase: string;
    failedStep?: string;
    error?: string;
    volunteerUrl?: string;
    steps: PipelineStep[];
    startedAt: string;
    finishedAt?: string;
  } | null;
}

const STEP_ICONS: Record<string, React.ReactNode> = {
  S1: <ShieldCheck className="h-4 w-4" />,
  S2: <HeartHandshake className="h-4 w-4" />,
  S3: <Server className="h-4 w-4" />,
  S4: <Cloud className="h-4 w-4" />,
  S5: <Database className="h-4 w-4" />,
  S6: <Rocket className="h-4 w-4" />,
};

function StepBadge({ status }: { status: PipelineStep['status'] }) {
  const map = {
    done: { cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40', icon: <CheckCircle2 className="h-3.5 w-3.5" />, text: 'DONE' },
    running: { cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40', icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, text: 'RUNNING' },
    failed: { cls: 'bg-red-500/15 text-red-300 border-red-500/40', icon: <XCircle className="h-3.5 w-3.5" />, text: 'FAILED' },
    skipped: { cls: 'bg-white/10 text-white/60 border-white/20', icon: <CheckCircle2 className="h-3.5 w-3.5" />, text: 'SKIPPED' },
    pending: { cls: 'bg-white/5 text-white/40 border-white/10', icon: <Loader2 className="h-3.5 w-3.5" />, text: 'PENDING' },
  } as const;
  const s = map[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${s.cls}`}>
      {s.icon}
      {s.text}
    </span>
  );
}

export default function GoLiveConsole() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [cfToken, setCfToken] = useState('');
  const [volunteerUrl, setVolunteerUrl] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/tokens/status', { cache: 'no-store' });
      const data: StatusResponse = await res.json();
      setStatus(data);
      setVolunteerUrl((prev) => prev || data.volunteerUrl || '');
    } catch {
      /* transient */
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    pollRef.current = setInterval(fetchStatus, 2500);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchStatus]);

  const pipelineRunning = status?.pipeline != null && status.pipeline.ok === null;

  const submit = async () => {
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch('/api/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cfToken, volunteerUrl }),
      });
      const data = await res.json();
      setResult({ ok: !!data.ok, message: data.message || (data.ok ? 'Accepted.' : 'Rejected.') });
      if (data.ok) {
        setCfToken('');
        fetchStatus();
      }
    } catch {
      setResult({ ok: false, message: 'Network error — please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const cf = status?.integrations.cloudflare;
  const cfOk = !!(cf?.saved && cf?.lastVerify?.ok);
  const volunteerSet = !!status?.volunteerUrl || !!status?.pipeline?.volunteerUrl;

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0F0C] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0A0F0C]/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#ffc53d] to-[#f0a90b] text-sm font-black text-black">
              1NP
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight sm:text-lg">Go-Live Console</h1>
              <p className="text-xs text-white/60">One Nation Pakistan — 1nationpakistan.org</p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-emerald-300 ${pipelineRunning ? 'animate-pulse' : ''}`}
          >
            {pipelineRunning ? 'PIPELINE LIVE' : 'AWAITING TOKEN'}
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        {/* Status board */}
        <section aria-label="Credential status">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: 'Cloudflare',
                icon: <Cloud className="h-4 w-4" />,
                ok: cfOk,
                note: cfOk ? 'Token verified' : 'TOKEN REQUIRED',
                mask: cf?.tokenMask,
              },
              {
                name: 'Vercel',
                icon: <Server className="h-4 w-4" />,
                ok: !!status?.integrations.vercel.saved,
                note: status?.integrations.vercel.saved ? 'Connected' : 'Missing',
                mask: status?.integrations.vercel.tokenMask,
              },
              {
                name: 'Turso DB',
                icon: <Database className="h-4 w-4" />,
                ok: !!status?.integrations.turso.saved,
                note: status?.integrations.turso.saved ? 'Connected' : 'Missing',
                mask: status?.integrations.turso.tokenMask,
              },
              {
                name: 'Volunteer CTA',
                icon: <HeartHandshake className="h-4 w-4" />,
                ok: volunteerSet,
                note: volunteerSet ? 'Link saved' : 'Optional — add below',
                mask: status?.volunteerUrl || '',
              },
            ].map((item) => (
              <Card key={item.name} className="border-white/10 bg-white/[0.04] text-white">
                <CardContent className="flex items-start gap-3 p-4">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      item.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {item.ok ? <CheckCircle2 className="h-5 w-5" /> : item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className={`text-xs ${item.ok ? 'text-emerald-300' : 'text-amber-300'}`}>{item.note}</p>
                    {item.mask ? <p className="mt-1 truncate text-[10px] text-white/40">{item.mask}</p> : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Instructions */}
        <Card className="border-white/10 bg-white/[0.04] text-white">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <KeyRound className="h-5 w-5 text-[#ffcf5c]" />
              How to create the Cloudflare token (2 minutes)
            </CardTitle>
            <CardDescription className="text-white/60">
              This is the only credential missing. Everything else is already connected and verified.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm text-white/80">
            <ol className="list-inside list-decimal space-y-2">
              <li>
                Open{' '}
                <a
                  href="https://dash.cloudflare.com/profile/api-tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#ffcf5c] underline underline-offset-2 hover:text-[#ffe08a]"
                >
                  dash.cloudflare.com/profile/api-tokens <ExternalLink className="h-3.5 w-3.5" />
                </a>{' '}
                (log in to the Cloudflare account that owns 1nationpakistan.org)
              </li>
              <li>
                Click <span className="font-semibold text-white">Create Token</span> → choose the{' '}
                <span className="font-semibold text-white">Edit Cloudflare Workers</span> template
              </li>
              <li>
                Under <span className="font-semibold text-white">Zone Resources</span> keep{' '}
                <span className="font-semibold text-white">Include · All zones</span>
              </li>
              <li>
                Click <span className="font-semibold text-white">+ Add more</span> → add{' '}
                <span className="font-semibold text-white">Zone · DNS · Edit</span> with Include · All zones
              </li>
              <li>
                Click <span className="font-semibold text-white">Continue to summary</span> →{' '}
                <span className="font-semibold text-white">Create Token</span> → copy the token
              </li>
              <li>Paste it below and hit Go Live — the pipeline does the rest automatically</li>
            </ol>
          </CardContent>
        </Card>

        {/* Token drop form */}
        <Card className="border-[#f0b90b]/30 bg-gradient-to-b from-[#191203]/60 to-[#0d120e]/60 text-white">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Rocket className="h-5 w-5 text-[#ffcf5c]" />
              Drop your token here
            </CardTitle>
            <CardDescription className="text-white/60">
              Stored server-side with owner-only permissions (0600). It is never displayed back or logged.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cf-token" className="text-white/80">
                Cloudflare API Token <span className="text-[#ffcf5c]">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="cf-token"
                  type={showToken ? 'text' : 'password'}
                  value={cfToken}
                  onChange={(e) => setCfToken(e.target.value)}
                  placeholder="paste token — looks like a long random string"
                  autoComplete="off"
                  aria-label="Cloudflare API token"
                  className="h-11 border-white/15 bg-black/40 pr-11 font-mono text-sm text-white placeholder:text-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((s) => !s)}
                  aria-label={showToken ? 'Hide token' : 'Show token'}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-white/50 transition hover:bg-white/10 hover:text-white"
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vol-url" className="text-white/80">
                Volunteer registration link <span className="text-white/40">(optional)</span>
              </Label>
              <Input
                id="vol-url"
                type="url"
                value={volunteerUrl}
                onChange={(e) => setVolunteerUrl(e.target.value)}
                placeholder="https://… (volunteer signup page — will be wired into the popup CTA)"
                aria-label="Volunteer registration link"
                className="h-11 border-white/15 bg-black/40 text-white placeholder:text-white/30"
              />
            </div>
            <Button
              onClick={submit}
              disabled={submitting || cfToken.trim().length < 20}
              className="h-11 w-full bg-gradient-to-b from-[#ffc53d] to-[#f0a90b] text-base font-bold text-black shadow-lg shadow-[#f0a90b]/25 transition hover:from-[#ffd060] hover:to-[#ffc000] sm:text-[15px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Verifying with Cloudflare…
                </>
              ) : (
                <>
                  <Rocket className="h-5 w-5" /> Verify &amp; Go Live
                </>
              )}
            </Button>

            {result && (
              <div
                role="alert"
                className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
                  result.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-red-500/40 bg-red-500/10 text-red-200'
                }`}
              >
                {result.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{result.message}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pipeline progress */}
        {status?.pipeline && (
          <Card className="border-white/10 bg-white/[0.04] text-white">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between gap-2 text-base sm:text-lg">
                <span className="flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-[#ffcf5c]" />
                  Go-Live Pipeline
                </span>
                <StepBadge status={status.pipeline.ok === true ? 'done' : status.pipeline.ok === false ? 'failed' : 'running'} />
              </CardTitle>
              <CardDescription className="text-white/60">
                {status.pipeline.ok === true
                  ? 'The real website is live with the new popup.'
                  : status.pipeline.ok === false
                    ? 'The pipeline hit an error — details below.'
                    : 'Running now — this panel refreshes itself every few seconds.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {status.pipeline.steps.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/25 p-3"
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      s.status === 'done'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : s.status === 'failed'
                          ? 'bg-red-500/15 text-red-300'
                          : s.status === 'running'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {STEP_ICONS[s.id] || <Rocket className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">{s.label}</p>
                      <StepBadge status={s.status} />
                    </div>
                    {s.detail ? (
                      <p className="mt-0.5 break-words text-xs text-white/55">{s.detail}</p>
                    ) : null}
                  </div>
                </div>
              ))}

              {status.pipeline.ok === true && (
                <a
                  href="https://1nationpakistan.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ffc53d] to-[#f0a90b] text-sm font-bold text-black transition hover:from-[#ffd060] hover:to-[#ffc000]"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open the live website
                </a>
              )}
              {status.pipeline.ok === false && (
                <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  {status.pipeline.error}
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </main>

      {/* Sticky footer */}
      <footer className="mt-auto border-t border-white/10 bg-[#0A0F0C]/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs text-white/50">
          <span>One Nation Pakistan · Be a Nation, Not Separation</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Tokens stored encrypted-at-rest permissions 0600 · never logged
          </span>
        </div>
      </footer>
    </div>
  );
}
