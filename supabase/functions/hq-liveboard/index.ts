// CEO Live Board feed (private, read-only). Serves the newest daily JSON that scripts/live-board-sync.sh
// copies next to this file as latest.json. No AI, no external calls: the data is rendered exactly as written.
// Edge workers cannot read files at runtime, so the JSON is a static import; a worker recycles
// after ~150 s idle and then picks up the new file.
import { guarded } from '../_shared/guard.ts';
import board from './latest.json' with { type: 'json' };

Deno.serve(guarded(async () => Response.json(board, { headers: { 'cache-control': 'no-store' } })));
