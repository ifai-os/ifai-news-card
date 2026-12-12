import { ThemeConfig, ModelOption } from "../types";
import { FALLBACK_MODELS, DEFAULT_MODEL_ID } from "../constants";
import { LayoutMode, buildLayoutMessages, cleanModelMarkdown, ChatMessage } from "../layouts";

// 模型调用默认走同源的 /api/llm：开发服务器（vite.config.ts）和 Docker 里的 nginx 把它转给 LLM_BASE_URL，
// 并在服务端加上 LLM_API_KEY，密钥不进浏览器。旧的 VITE_OPENAI_BASE_URL + VITE_OPENAI_API_KEY（浏览器直连）
// 仍然认，只建议本机自己用。
const runtimeConfig = (typeof window !== 'undefined' && window.__APP_CONFIG__) || {};
const DIRECT_BASE_URL = (runtimeConfig.VITE_OPENAI_BASE_URL || import.meta.env.VITE_OPENAI_BASE_URL)?.trim().replace(/\/+$/, '');
const DIRECT_API_KEY = (runtimeConfig.VITE_OPENAI_API_KEY || import.meta.env.VITE_OPENAI_API_KEY)?.trim();
export const PROXY_BASE = '/api/llm';

const target = () =>
  DIRECT_BASE_URL && DIRECT_API_KEY
    ? { baseUrl: DIRECT_BASE_URL, headers: { Authorization: `Bearer ${DIRECT_API_KEY}` } as Record<string, string> }
    : { baseUrl: PROXY_BASE, headers: {} as Record<string, string> };

const gatewayFetch = async (path: string, init: RequestInit = {}) => {
  const { baseUrl, headers } = target();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', 'x-ifai-purpose': 'poster-layout', ...headers, ...init.headers },
    });
  } catch {
    throw new Error('连不上排版模型。可以先用「快速排版」（不调用模型）。');
  }
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 200);
    if (response.status === 404) throw new Error('没有配置排版模型（服务端缺 LLM_BASE_URL）。可以先用「快速排版」。');
    if (response.status === 429) throw new Error('排版模型今天的额度用完或排队已满，请稍后再试，或先用「快速排版」。');
    throw new Error(`排版模型请求失败（${response.status}）：${detail || response.statusText}`);
  }
  return response;
};

/** 不许别的程序调用的模型。 */
export const isRestrictedModel = (id: string) => /dealign/i.test(id);

const getModelType = (model: string): ModelOption['type'] => {
  const lower = model.toLowerCase();
  if (lower.includes('mini') || lower.includes('nano') || lower.includes('lite') || lower.includes('gemma')) return 'lite';
  if (lower.includes('pro') || lower.includes('o1') || lower.includes('o3') || lower.includes('reason')) return 'pro';
  return 'flash';
};

export const fetchAvailableModels = async (): Promise<ModelOption[]> => {
  try {
    const response = await gatewayFetch('/models');
    if (!(response.headers.get('content-type') || '').includes('json')) return FALLBACK_MODELS;
    const payload = await response.json() as { data?: Array<{ id?: string; owned_by?: string }> };
    const models = (payload.data || [])
      .filter((model): model is { id: string; owned_by?: string } => Boolean(model.id))
      // dealign 版千问的许可只允许新闻流水线用（站长 2026-12-11），这里不列出来。
      .filter((model) => !isRestrictedModel(model.id))
      .map((model) => ({
        id: model.id, name: model.id,
        badge: model.id === DEFAULT_MODEL_ID ? '默认模型' : '可用',
        description: model.owned_by ? `提供方：${model.owned_by}` : 'OpenAI 兼容网关模型',
        type: getModelType(model.id),
      }));
    if (!models.some((model) => model.id === DEFAULT_MODEL_ID)) {
      models.unshift({ ...FALLBACK_MODELS[0] });
    }
    return models;
  } catch (error) {
    console.warn('模型列表加载失败，使用默认模型：', error);
    return FALLBACK_MODELS;
  }
};

/** OpenAI 兼容的回答：普通 JSON（Studio 入口会在 JSON 前面写空格保活）或 SSE 流。 */
export const readCompletionText = (body: string): string => {
  const trimmed = body.trim();
  if (trimmed.startsWith('{')) {
    const payload = JSON.parse(trimmed) as { choices?: Array<{ message?: { content?: string } }>; error?: { message?: string } };
    if (payload.error) throw new Error(`排版模型出错：${payload.error.message || '未知错误'}`);
    return payload.choices?.[0]?.message?.content ?? '';
  }
  let text = '';
  for (const line of trimmed.split('\n')) {
    const data = line.startsWith('data:') ? line.slice(5).trim() : '';
    if (!data || data === '[DONE]') continue;
    try {
      const chunk = JSON.parse(data) as { choices?: Array<{ delta?: { content?: string } }> };
      text += chunk.choices?.[0]?.delta?.content ?? '';
    } catch { /* 网关的保活行 */ }
  }
  return text;
};

const complete = async (model: string, messages: ChatMessage[], temperature = 0.2) => {
  const response = await gatewayFetch('/chat/completions', {
    method: 'POST',
    body: JSON.stringify({ model: model || DEFAULT_MODEL_ID, messages, temperature, stream: false }),
  });
  const text = readCompletionText(await response.text());
  if (!text.trim()) throw new Error('排版模型没有返回内容。');
  return text;
};

/** 按版式让模型排版，返回 Markdown。 */
export const layoutWithModel = async (mode: LayoutMode, rawText: string, model: string = DEFAULT_MODEL_ID): Promise<string> =>
  cleanModelMarkdown(await complete(model, buildLayoutMessages(mode, rawText), 0.2));

const parseJson = <T>(content: string): T => JSON.parse(content.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '')) as T;

export const getTrendingTopics = async (modelName: string = DEFAULT_MODEL_ID): Promise<{ topics: string[], sources: { uri: string, title: string }[] }> => {
  const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  const content = await complete(modelName, [
    { role: 'system', content: 'Return only valid JSON, without Markdown fences.' },
    { role: 'user', content: `Today is ${today}. List 5 current hot-news, upcoming festival, or pop-culture topics suitable for a UI theme. Each title must be under 10 Chinese characters. Return {"topics":["..."]}.` },
  ], 0.7);
  const parsed = parseJson<{ topics?: string[] }>(content);
  return { topics: Array.isArray(parsed.topics) ? parsed.topics : [], sources: [] };
};

export interface ThemeGenerationResult { theme: ThemeConfig; decorations: string[]; }

export const generateThemeFromTopic = async (topic: string, modelName: string = DEFAULT_MODEL_ID): Promise<ThemeGenerationResult> => {
  const content = await complete(modelName, [
    { role: 'system', content: 'You are a Senior UI/UX Designer. Return only valid JSON without Markdown fences. Create a readable Tailwind CSS information-card theme. Required keys: name, bgClass, containerClass, titleClass, itemClass, linkClass, footerClass, accentColor, fontFamily, decorations. fontFamily must be font-sans, font-serif, or font-mono. decorations must be 5 emojis.' },
    { role: 'user', content: `Generate a theme and 5 decorations for: ${topic}` },
  ], 0.8);
  const raw = parseJson<Partial<ThemeConfig> & { decorations?: string[] }>(content);
  const decorations = raw.decorations || [];
  const theme: ThemeConfig = {
    id: `custom-${Date.now()}`, name: raw.name || '自定义主题', bgClass: raw.bgClass || 'bg-slate-100', containerClass: raw.containerClass || 'bg-white border border-slate-200 shadow-lg', titleClass: raw.titleClass || 'text-slate-900', itemClass: raw.itemClass || 'text-slate-600', linkClass: raw.linkClass || 'text-blue-600', footerClass: raw.footerClass || 'border-slate-200 text-slate-400', accentColor: raw.accentColor || '#0F172A', fontFamily: raw.fontFamily === 'font-serif' || raw.fontFamily === 'font-mono' ? raw.fontFamily : 'font-sans', showWatermark: true, isCustom: true, avatarDecoration: decorations[0],
  };
  return { theme, decorations };
};
