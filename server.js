// 本地开发服务器：HTTPS 9667，HTTP 9666 按主机名跳转 HTTPS。
// 证书使用 mkcert 本地证书；禁用端口 80/443/8080/8443/8888 及附近数字。
import express from 'express';
import fs from 'fs';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';

const httpsPort = 9667;
const httpPort = 9666;
const key = 'D:/mkcert/localhost-key.pem';
const cert = 'D:/mkcert/localhost.pem';

const app = express();
app.enable('strict routing');

const root = fileURLToPath(new URL('.', import.meta.url));
app.use(express.static(root, { extensions: ['html'] }));

app.use((req, res) => {
  res.status(404).sendFile(`${root}404.html`);
});

// 启动守卫：便于被检查脚本 import 而不监听端口
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // 证书缺失时无法提供 HTTPS：退化为仅 HTTP，由 HTTP 端口直接提供页面
  const hasCerts = fs.existsSync(key) && fs.existsSync(cert);
  if (hasCerts) {
    // HTTP 按请求主机名跳 HTTPS；不支持 HTTPS 的场景不跳转、保留 HTTP
    http.createServer((req, res) => {
      res.writeHead(301, { Location: `https://${req.headers.host ? req.headers.host.split(':')[0] : req.headers.host}:${httpsPort}${req.url}` });
      res.end();
    }).listen(httpPort);

    https.createServer({
      key: fs.readFileSync(key),
      cert: fs.readFileSync(cert)
    }, app).listen(httpsPort, () => {
      console.log(`HTTPS: https://localhost:${httpsPort}/`);
      console.log(`HTTP : http://localhost:${httpPort}/ (按主机名跳转 HTTPS)`);
    });
  } else {
    http.createServer(app).listen(httpPort, () => {
      console.log(`证书不存在（${key} / ${cert}），仅启用 HTTP: http://localhost:${httpPort}/`);
    });
  }
}
