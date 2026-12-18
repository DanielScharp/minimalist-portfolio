// Gera public/t.js (coleta) e public/t-rec.js (gravação de sessão) a partir
// de analytics-client/. Rode com `pnpm build:analytics` depois de mudar a coleta.
import { build } from 'esbuild'

const shared = {
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2019'],
  legalComments: 'none',
  logLevel: 'info',
}

await build({ ...shared, entryPoints: ['analytics-client/tracker.ts'], outfile: 'public/t.js' })
await build({ ...shared, entryPoints: ['analytics-client/recorder.ts'], outfile: 'public/t-rec.js' })
