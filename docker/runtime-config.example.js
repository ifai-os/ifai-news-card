// 可选：复制成 public/runtime-config.js 改默认模型。这个文件会下发给浏览器，不要写密钥；
// 密钥用 .env 的 LLM_API_KEY，由服务端转发时加上。
window.__APP_CONFIG__ = {
  VITE_OPENAI_MODEL: 'auto/gemini-4-hydrogen',
};
