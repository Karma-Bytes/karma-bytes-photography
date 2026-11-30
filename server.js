const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { directories, writeCatalog } = require('./public/scan');

const root = path.join(__dirname, 'public');
const port = Number(process.env.PORT) || 4173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

let scanTimer = null;
function refreshCatalog(reason) {
  const catalog = writeCatalog(root);
  const total = Object.values(catalog).reduce((sum, files) => sum + files.length, 0);
  console.log(`${reason}: ${total} photo${total === 1 ? '' : 's'} ready.`);
}

function scheduleRefresh() {
  clearTimeout(scanTimer);
  scanTimer = setTimeout(() => refreshCatalog('Album folders changed'), 400);
}

directories.forEach(dir => {
  const dirPath = path.join(root, dir);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  fs.watch(dirPath, scheduleRefresh);
});

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const requested = urlPath === '/' ? '/index.html' : urlPath;
  const file = path.resolve(root, '.' + requested);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Close the other website window and try again.`);
  } else {
    console.error(error.message);
  }
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  const address = `http://127.0.0.1:${port}/`;
  refreshCatalog('Photo folders scanned');
  console.log(`Karma Bytes Photography is open at ${address}`);
  console.log('Leave this window open. Drop pictures into an album folder, then refresh the browser.');
  if (process.env.NO_BROWSER !== '1') {
    exec(`start "" "${address}"`);
  }
});
