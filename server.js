// 本地开发服务器：HTTPS 9665，HTTP 9664 按请求主机名跳转 HTTPS。
// 证书使用 mkcert 本地证书；禁用端口 80/443/8080/8443/8888 及附近数字。
// HTTPS 不可用（证书缺失/服务未启动）时保留在 HTTP，不跳转。
import express from 'express';
import fs from 'fs';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';

const httpsPort = 9665;
const httpPort = 9664;
const key = 'D:/mkcert/localhost-key.pem';
const cert = 'D:/mkcert/localhost.pem';

const app = express();
app.enable('strict routing');

const root = fileURLToPath(new URL('.', import.meta.url));
app.use(express.static(root, { extensions: ['html'] }));

app.use((req, res) => {
  res.status(404).sendFile(`${root}404.html`);
});

// HTTP 入口：按请求主机名跳 HTTPS；HTTPS 不可用时保留在 HTTP（不跳转）
function createHttpEntry(httpsPort, serve) {
  const probeCache = new Map();
  const probeHttps = (host) => new Promise((resolve) => {
    const req = https.request({ host, port: httpsPort, path: '/', method: 'HEAD', rejectUnauthorized: false, timeout: 1500 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.end();
  });
  const isHttpsAvailable = (host) => {
    const cached = probeCache.get(host);
    if (cached && Date.now() - cached.at < 2000) return cached.promise;
    const promise = probeHttps(host);
    probeCache.set(host, { at: Date.now(), promise });
    return promise;
  };
  return (req, res) => {
    const host = (req.headers.host || 'localhost').replace(/:\d+$/, '');
    void isHttpsAvailable(host).then((available) => {
      if (!available) return serve(req, res);
      res.writeHead(302, { Location: `https://${host}:${httpsPort}${req.url || '/'}` });
      res.end();
    });
  };
}

// 启动守卫：便于被检查脚本 import 而不监听端口
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // 证书缺失时无法提供 HTTPS：退化为仅 HTTP，由 HTTP 端口直接提供页面
  const hasCerts = fs.existsSync(key) && fs.existsSync(cert);
  if (hasCerts) {
    https.createServer({
      key: fs.readFileSync(key),
      cert: fs.readFileSync(cert)
    }, app).listen(httpsPort, () => {
      console.log(`HTTPS: https://localhost:${httpsPort}/`);
    });
  } else {
    console.log(`证书不存在（${key} / ${cert}），仅启用 HTTP: http://localhost:${httpPort}/`);
  }
  // HTTP 按请求主机名跳 HTTPS；HTTPS 不可用时保留 HTTP
  http.createServer(createHttpEntry(httpsPort, app)).listen(httpPort, () => {
    console.log(`HTTP : http://localhost:${httpPort}/（按主机名跳 HTTPS，HTTPS 不可用时保留 HTTP）`);
  });
}
