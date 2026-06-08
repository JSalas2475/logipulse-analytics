import { Copy, Database, ExternalLink, FileCode } from 'lucide-react'

const STEPS = [
  'Create a NEW Supabase project (suggested name: logipulse-capstone). Do not reuse credentials from other products.',
  'In Project Settings → API, copy Project URL and anon public key.',
  'Paste those values in .env.local (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).',
  'Apply the schema: supabase link + supabase db push (see ONBOARDING.md).',
  'Restart the dev server: npm.cmd run dev',
]

export default function EnvSetupScreen() {
  const copyCmd = 'copy .env.example .env.local'

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-bg-primary">
      <div className="card max-w-lg w-full">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center">
            <Database size={22} className="text-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-text-primary">Your Capstone backend</h1>
            <p className="text-sm text-text-muted">LogiPulse Analytics — independent project</p>
          </div>
        </div>

        <p className="text-text-secondary text-sm leading-relaxed mb-4">
          This app requires <strong className="text-text-primary">your own Supabase project</strong>, created
          from scratch for the Capstone. Without a valid <code className="text-accent-text">.env.local</code>,
          there is no login or data.
        </p>

        <a
          href="https://supabase.com/dashboard/new/new-project"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full flex items-center justify-center gap-2 mb-6"
        >
          <ExternalLink size={16} />
          Create new Supabase project
        </a>

        <ol className="space-y-3 mb-6">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm text-text-secondary">
              <span className="shrink-0 w-6 h-6 rounded-full bg-accent-light text-accent-text text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="rounded-xl bg-bg-tertiary border border-border p-4 mb-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">
            <FileCode size={14} />
            PowerShell — if you do not have .env.local yet
          </div>
          <code className="text-sm text-text-primary break-all">{copyCmd}</code>
        </div>

        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(copyCmd)}
          className="btn-secondary w-full flex items-center justify-center gap-2"
        >
          <Copy size={16} />
          Copy command
        </button>

        <p className="text-xs text-text-muted mt-4 text-center">
          Full guide: ONBOARDING.md
        </p>
      </div>
    </div>
  )
}
