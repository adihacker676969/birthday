const esbuild = require('esbuild');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

async function buildBundle() {
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'door-scene.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2020'],
    outfile: path.join(rootDir, 'assets', 'door-3d.bundle.js'),
    logLevel: 'info',
  });
}

if (require.main === module) {
  buildBundle().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { buildBundle };
