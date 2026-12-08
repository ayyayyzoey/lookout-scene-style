// Minimal local server: uses only the Node.js standard library.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const generated = path.join(root, 'generated');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8' };
function readKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY.trim();
  try {
    const env = fs.readFileSync(path.join(root, '.env'), 'utf8');
    return env.match(/^\s*OPENAI_API_KEY\s*=\s*(.*?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g, '') || '';
  } catch { return ''; }
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/api/generate-scene') {
    let body = '';
    for await (const chunk of req) body += chunk;
    let prompt;
    try { prompt = String(JSON.parse(body).prompt || '').trim(); } catch { res.writeHead(400).end(JSON.stringify({error:'请求格式不正确。'})); return; }
    if (!prompt) { res.writeHead(400, {'Content-Type':'application/json'}).end(JSON.stringify({error:'请先写下场景描述。'})); return; }
    const apiKey = readKey();
    if (!apiKey) { res.writeHead(503, {'Content-Type':'application/json'}).end(JSON.stringify({error:'图片生成还未启用：请配置自己的 OpenAI API Key（OPENAI_API_KEY），再重启本地服务。'})); return; }
    try {
      const response = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST', headers: {'Authorization':`Bearer ${apiKey}`, 'Content-Type':'application/json'},
        body: JSON.stringify({model:'gpt-image-1', prompt:`Create a photorealistic fashion editorial background scene for an outfit inspiration website. Scene: ${prompt}. No text, logos, or watermark. Wide landscape composition, natural lighting.`, size:'1536x1024', quality:'low', n:1})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || '图片服务暂不可用。');
      const b64 = result.data?.[0]?.b64_json;
      if (!b64) throw new Error('图片服务没有返回图片。');
      fs.mkdirSync(generated, {recursive:true});
      const name = `${Date.now()}.png`;
      fs.writeFileSync(path.join(generated, name), Buffer.from(b64, 'base64'));
      res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify({imageUrl:`/generated/${name}`}));
    } catch (e) { res.writeHead(502, {'Content-Type':'application/json'}).end(JSON.stringify({error:`图片生成失败：${e.message}`})); }
    return;
  }
  const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const file = path.resolve(root, requested);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end('Forbidden'); return; }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(data);
  });
});
server.listen(Number(process.env.PORT) || 3000, '127.0.0.1', () => console.log(`Preview: http://localhost:${Number(process.env.PORT)||3000}`));
