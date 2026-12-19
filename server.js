const fs = require('node:fs')
const path = require('node:path')

const domain = process.env.PUBLIC_HOST || 'decisive-salmon-swallow-73.hostingersite.com'
const publicUrl = process.env.PUBLIC_URL || `https://${domain}/`
const rawPort = process.env.PORT
const port = rawPort && /^\d+$/.test(String(rawPort)) ? String(rawPort) : '3080'
const host = process.env.HOST || '127.0.0.1'

const dshHome = process.env.DSH_HOME || path.join(__dirname, '.dsh-home')
fs.mkdirSync(dshHome, { recursive: true })
process.env.DSH_HOME = dshHome

// Force Gemini-only fast models and disable DeepSeek routes so the 0-balance DeepSeek key is never called.
const webProfileDir = path.join(dshHome, 'profiles', 'web')
const webPatchPath = path.join(webProfileDir, 'cordis.patch.yml')
if (process.env.GEMINI_API_KEY) {
  fs.mkdirSync(webProfileDir, { recursive: true })
  fs.writeFileSync(
    webPatchPath,
    [
      '- id: llm-deepseek',
      '  disabled: true',
      '- id: llm-deepseek-account',
      '  disabled: true',
      '- id: web-search-deepseek',
      '  disabled: true',
      '- id: llm-pi-ai',
      '  config:',
      '    providers:',
      '      google:',
      '        displayName: Google Gemini',
      '        apiKeyEnv: GEMINI_API_KEY',
      '        api: google-generative-ai',
      '        baseURL: https://generativelanguage.googleapis.com/v1beta',
      '        defaultInput: [text, image]',
      '        reasoning: low',
      '        retryPolicy:',
      '          mode: normal',
      '          maxRetries: 1',
      '        models:',
      '          - id: gemini-3.1-flash-lite',
      '            name: Gemini 3.1 Flash Lite (Ultra Fast)',
      '            input: [text, image]',
      '            reasoningEfforts:',
      '              minimal: minimal',
      '              low: low',
      '              medium: medium',
      '              high: high',
      '          - id: gemini-3.5-flash-lite',
      '            name: Gemini 3.5 Flash Lite (Fast)',
      '            input: [text, image]',
      '            reasoningEfforts:',
      '              minimal: minimal',
      '              low: low',
      '              medium: medium',
      '              high: high',
      '          - id: gemini-3-flash-preview',
      '            name: Gemini 3 Flash Preview (Fast + Smart)',
      '            input: [text, image]',
      '            reasoningEfforts:',
      '              minimal: minimal',
      '              low: low',
      '              medium: medium',
      '              high: high',
      '          - id: gemini-flash-lite-latest',
      '            name: Gemini Flash-Lite Latest',
      '            input: [text, image]',
      '            reasoningEfforts:',
      '              minimal: minimal',
      '              low: low',
      '              medium: medium',
      '              high: high',
      '          - id: gemini-3.1-flash-lite-preview',
      '            name: Gemini 3.1 Flash Lite Preview',
      '            input: [text, image]',
      '            reasoningEfforts:',
      '              minimal: minimal',
      '              low: low',
      '              medium: medium',
      '              high: high',
      '          - id: gemini-2.5-flash',
      '            name: Gemini 2.5 Flash (Stable)',
      '            input: [text, image]',
      '            reasoningEfforts:',
      '              minimal: minimal',
      '              low: low',
      '              medium: medium',
      '              high: high',
      '- id: agent-default-model',
      '  config:',
      '    provider: google',
      '    model: gemini-3.1-flash-lite',
      '',
    ].join('\n'),
    'utf8'
  )
}

// Shared Linux hosting often mounts /tmp as noexec; load prebuilt .node addons directly from node_modules.
process.env.NARB_DISABLE_NATIVE_CACHE = process.env.NARB_DISABLE_NATIVE_CACHE || '1'

process.argv = [
  process.argv[0],
  'dsh',
  '--profile',
  'web',
  '--no-open',
  '--host',
  host,
  '--port',
  port,
  '--public-url',
  publicUrl,
  '--trusted-host',
  domain,
]

console.log(
  `[dsh-launcher] node=${process.version} dshHome=${dshHome} patchExists=${fs.existsSync(webPatchPath)} hasGeminiKey=${Boolean(process.env.GEMINI_API_KEY)} host=${host} port=${port}`
)

function formatCauseChain(err) {
  const details = []
  let cur = err
  let depth = 0
  while (cur && depth < 8) {
    details.push({
      message: cur.message || String(cur),
      code: cur.code,
      attempts: cur.attempts,
    })
    cur = cur.cause
    depth += 1
  }
  return details
}

;(async () => {
  try {
    const { runCli } = await import('@deepseek-ai/dsh/lib/bin.js')
    await runCli()
  } catch (err) {
    console.error('[dsh-launcher] fatal startup error:', JSON.stringify(formatCauseChain(err)), err)
    process.exitCode = 1
  }
})()
