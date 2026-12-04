// Serve the built site from dist/ to check it locally.
import { join, normalize } from 'node:path';

const root = 'dist';
const port = Number(process.env.PORT ?? 4173);

const server = Bun.serve({
  port,
  async fetch(request) {
    const path = normalize(decodeURIComponent(new URL(request.url).pathname));
    const file = Bun.file(
      join(root, path.endsWith('/') ? `${path}index.html` : path),
    );
    return (await file.exists())
      ? new Response(file)
      : new Response('Not found', { status: 404 });
  },
});

console.log(`Serving ${root}/ at ${server.url}`);
