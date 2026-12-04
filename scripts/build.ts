// Production build: type-checked separately by `tsc`, bundled here with Bun.
import { cp, rm } from 'node:fs/promises';

const outdir = 'dist';
const fontsDir = 'fonts';

await rm(outdir, { recursive: true, force: true });

const result = await Bun.build({
  entrypoints: ['./index.html'],
  outdir,
  minify: true,
  // Bun inlines every font a stylesheet references as a data URL, which would put all font
  // subsets into one large stylesheet. Keep the fonts as separate files instead, so the browser
  // only downloads the subsets (unicode-range) a page actually uses.
  external: ['*.woff2'],
});

if (!result.success) {
  for (const message of result.logs) console.error(message);
  process.exit(1);
}

// Point the stylesheet at the copied fonts. The URLs stay relative, so the site also works
// from a sub-folder.
for (const output of result.outputs) {
  if (!output.path.endsWith('.css')) continue;
  const css = await Bun.file(output.path).text();
  await Bun.write(
    output.path,
    css.replaceAll('../assets/fonts/', `${fontsDir}/`),
  );
}
await cp('src/assets/fonts', `${outdir}/${fontsDir}`, {
  recursive: true,
  filter: (path) => !path.endsWith('.md'),
});

// Files served as they are, such as the font licences.
await cp('public', outdir, { recursive: true });

for (const output of result.outputs) {
  const kb = (output.size / 1024).toFixed(1);
  console.log(`${output.path.replace(`${process.cwd()}/`, '')}  ${kb} kB`);
}
