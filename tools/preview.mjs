/**
 * Serves the production export on a fixed local port, so it is easy to open
 * the same URL again after a rebuild rather than hunting for a new random
 * port each time.
 *
 *   npm run build
 *   npm run preview        # http://127.0.0.1:4173
 *
 * This is the same server `audit.mjs` and `capture-site.mjs` use internally
 * (`tools/lib/static-server.mjs`), just left running instead of torn down
 * after one request, so it matches what Netlify will actually serve.
 */
import { serve } from "./lib/static-server.mjs";
import path from "node:path";

const PORT = 4173;
const root = path.resolve(import.meta.dirname, "..", "out");
const server = await serve(root, PORT);

console.log(`Serving ${root}\n  -> ${server.origin}\n\nCtrl+C to stop.`);
