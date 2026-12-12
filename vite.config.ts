/// <reference types="vitest/config" />
import path from 'path';
import { defineConfig, loadEnv, ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

// /api/llm 转给 OpenAI 兼容网关（LLM_BASE_URL，到 /v1 为止），密钥 LLM_API_KEY 只在这里加，不进浏览器。
// 两个变量都写在 .env（不提交）里，名字不带 VITE_ 前缀，所以不会打进前端代码。
export const llmProxy = (env: Record<string, string | undefined>): Record<string, ProxyOptions> => {
  const base = env.LLM_BASE_URL?.trim().replace(/\/+$/, '');
  if (!base) return {};
  const key = env.LLM_API_KEY?.trim();
  return {
    '/api/llm': {
      target: base,
      changeOrigin: true,
      rewrite: (p) => p.replace(/^\/api\/llm/, ''),
      // 模型排队时可能要一分多钟才回。
      timeout: 180_000,
      proxyTimeout: 180_000,
      configure: (proxy) => {
        proxy.on('proxyReq', (req) => {
          if (key) req.setHeader('Authorization', `Bearer ${key}`);
        });
      },
    },
  };
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = llmProxy(env);
  return {
    server: { port: 3000, host: '0.0.0.0', proxy },
    preview: { port: 4173, host: '0.0.0.0', proxy },
    plugins: [react()],
    resolve: { alias: { '@': path.resolve(__dirname, '.') } },
    test: { environment: 'node', include: ['tests/**/*.test.{ts,tsx}'] },
  };
});
