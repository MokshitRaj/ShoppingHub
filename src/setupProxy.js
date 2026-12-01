/**
 * Dev-server proxy — scoped to /api only, so public/ static assets
 * (logo.svg, manifest.json, images) are still served by the dev server.
 */
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:4001',
      changeOrigin: true,
    })
  );
};
