// Bundle web/ into one self-contained preview.html, using the esbuild and React already on this machine.
// The deployed site is built by Vite (see web/package.json); this is only for a quick offline look.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const modules = process.env.TOOL_MODULES || '/opt/npm-tools/node_modules';
const esbuild = createRequire(modules + '/')('esbuild');

const result = await esbuild.build({
  entryPoints: [path.join(root, 'web/src/main.jsx')],
  bundle: true, minify: true, write: false, outdir: 'out', format: 'iife',
  jsx: 'automatic', loader: { '.json': 'json' }, nodePaths: [modules],
  define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none'
});
const js = result.outputFiles.find((f) => f.path.endsWith('.js')).text;
const css = result.outputFiles.find((f) => f.path.endsWith('.css')).text;
let html = fs.readFileSync(path.join(root, 'web/index.html'), 'utf8');
html = html.replace('</head>', () => '<style>' + css + '</style>\n</head>');
html = html.replace('<script type="module" src="/src/main.jsx"></script>', () => '<script>' + js.replace(/<\/script/g, '<\\/script') + '</script>');
fs.writeFileSync(path.join(root, 'preview.html'), html);
console.log('preview.html', html.length, 'bytes; warnings:', result.warnings.length);
