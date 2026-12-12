import { ThemeConfig, ModelOption } from './types';
import { LAYOUTS } from './layouts';

// 默认走 Studio 上的 agy（Gemini 4 Hydrogen，订阅额度，0 元）；见 README「排版模型」。
export const DEFAULT_MODEL_ID = ((typeof window !== 'undefined' ? window.__APP_CONFIG__?.VITE_OPENAI_MODEL : undefined) || import.meta.env.VITE_OPENAI_MODEL)?.trim() || 'auto/gemini-4-hydrogen';

export const FALLBACK_MODELS: ModelOption[] = [
  {
    id: DEFAULT_MODEL_ID,
    name: DEFAULT_MODEL_ID,
    badge: '默认模型',
    description: 'Studio 上的 agy，订阅额度',
    type: 'flash'
  },
];

export const AVAILABLE_MODELS = FALLBACK_MODELS;

export const DEFAULT_AVATAR = null;

export const INITIAL_TEXT = LAYOUTS[0].sample;

export const THEMES: ThemeConfig[] = [
  {
    id: 'clean-white',
    name: '极简白',
    bgClass: 'bg-[#F2F4F6]', // Soft neutral background
    containerClass: 'bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-slate-100', // Modern soft shadow
    titleClass: 'text-slate-900 border-b border-slate-200 pb-5 mb-8',
    itemClass: 'text-slate-600 font-normal',
    linkClass: 'text-slate-400 font-mono text-xs no-underline hover:text-slate-600',
    footerClass: 'border-slate-100 text-slate-400',
    fontFamily: 'font-sans',
    accentColor: '#0F172A', // Slate 900
    showWatermark: true,
    palette: { bg: '#F2F4F6', surface: '#FFFFFF', ink: '#0F172A', muted: '#64748B', accent: '#0F172A', border: '#E2E8F0' },
  },
  {
    id: 'caramel-pop',
    name: '产品君主题色',
    bgClass: 'bg-[#FFDE59]', // Bright Buttercup Yellow matched from image
    containerClass: 'bg-[#FFF8E7] border-4 border-[#5D4037] shadow-[8px_8px_0_0_rgba(93,64,55,1)] rounded-xl',
    titleClass: 'text-[#3E2723] border-b-4 border-[#5D4037]/10 pb-5 mb-8 font-black tracking-tight',
    itemClass: 'text-[#5D4037] font-bold',
    linkClass: 'text-[#E65100] font-mono text-xs no-underline hover:text-[#BF360C] bg-transparent', // Added bg-transparent explicitly
    footerClass: 'border-[#5D4037]/20 text-[#5D4037]',
    fontFamily: 'font-sans',
    accentColor: '#5D4037', // Dark Brown
    showWatermark: true,
    palette: { bg: '#FFDE59', surface: '#FFF8E7', ink: '#3E2723', muted: '#5D4037', accent: '#E65100', border: '#5D4037' },
  },
  {
    id: 'dark-neon',
    name: '赛博黑',
    bgClass: 'bg-[#0B1120]', // Very dark blue/black
    containerClass: 'bg-[#151e32] border border-slate-700/50 shadow-2xl',
    titleClass: 'text-white border-b border-slate-700 pb-5 mb-8 tracking-wide',
    itemClass: 'text-slate-300 font-light tracking-wide',
    linkClass: 'text-indigo-400 font-mono text-xs no-underline opacity-70',
    footerClass: 'border-slate-700 text-slate-400', // Specifically lighter text for dark background
    fontFamily: 'font-sans',
    accentColor: '#818CF8', // Indigo 400
    showWatermark: true,
    palette: { bg: '#0B1120', surface: '#151E32', ink: '#F8FAFC', muted: '#94A3B8', accent: '#818CF8', border: '#334155' },
  },
  {
    id: 'elegant-paper',
    name: '雅致纸',
    bgClass: 'bg-[#EAE5DA]', // Warm beige
    containerClass: 'bg-[#FDFBF7] border border-[#D6D3C9] shadow-[10px_10px_0_0_rgba(214,211,201,0.5)]',
    titleClass: 'text-[#4A4238] border-b border-[#D6D3C9] pb-5 mb-8 italic font-serif',
    itemClass: 'text-[#5C554B]',
    linkClass: 'text-[#9C9283] font-sans text-xs underline decoration-dotted',
    footerClass: 'border-[#D6D3C9] text-[#9C9283]',
    fontFamily: 'font-serif',
    accentColor: '#8C7E6A',
    showWatermark: true,
    palette: { bg: '#EAE5DA', surface: '#FDFBF7', ink: '#4A4238', muted: '#9C9283', accent: '#8C7E6A', border: '#D6D3C9' },
  },
  {
    id: 'gradient-blue',
    name: '商务蓝',
    bgClass: 'bg-gradient-to-br from-[#E0E7FF] to-[#F0F5FF]',
    containerClass: 'bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl ring-1 ring-black/5',
    titleClass: 'text-[#1E3A8A] bg-blue-50/80 p-6 -mx-6 mb-8 rounded-lg',
    itemClass: 'text-[#334155] border-b border-slate-100/50 last:border-0 font-medium pb-2 mb-2',
    linkClass: 'text-[#64748B] font-mono text-xs',
    footerClass: 'border-slate-200 text-slate-400',
    fontFamily: 'font-sans',
    accentColor: '#2563EB',
    showWatermark: true,
    palette: { bg: '#E0E7FF', surface: '#FFFFFF', ink: '#1E3A8A', muted: '#64748B', accent: '#2563EB', border: '#E2E8F0' },
  },
  {
    id: 'soft-gradient',
    name: '雅致渐变',
    bgClass: 'bg-gradient-to-br from-[#E5F1EB] via-[#FAF9F5] to-[#FCE9E6]', // Soft green to white to warm peach/pink
    containerClass: 'bg-white/80 backdrop-blur-xl rounded-[24px] shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-white',
    titleClass: 'text-[#1C2331] border-b border-black/5 pb-6 mb-8 font-black tracking-tight',
    itemClass: 'text-[#334155] font-medium',
    linkClass: 'text-[#94A3B8] font-mono text-[11px] no-underline hover:text-[#64748B] bg-slate-50/80 px-2 py-0.5 rounded',
    footerClass: 'border-slate-100/60 text-[#64748B]',
    fontFamily: 'font-sans',
    accentColor: '#0F766E', // A soft teal/green accent
    showWatermark: true,
    palette: { bg: '#FAF9F5', surface: '#FFFFFF', ink: '#1C2331', muted: '#64748B', accent: '#0F766E', border: '#E2E8F0' },
  },
  {
    id: 'eco-gradient',
    name: '清新生态',
    bgClass: 'bg-gradient-to-br from-[#E1EFEA] via-[#F8F7F3] to-[#FBECE6]',
    containerClass: 'bg-white/85 backdrop-blur-2xl rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/70',
    titleClass: 'text-[#111827] border-b border-[#111827]/5 pb-6 mb-8 font-black tracking-tighter',
    itemClass: 'text-[#374151] font-medium',
    linkClass: 'text-[#059669] font-mono text-[11px] no-underline hover:text-[#047857] bg-[#E1EFEA]/50 px-2.5 py-1 rounded-full',
    footerClass: 'border-[#111827]/5 text-[#6B7280]',
    fontFamily: 'font-sans',
    accentColor: '#059669',
    showWatermark: true,
    palette: { bg: '#F8F7F3', surface: '#FFFFFF', ink: '#111827', muted: '#6B7280', accent: '#059669', border: '#E5E7EB' },
  },
  {
    id: 'fde-insight',
    name: '商业洞察',
    bgClass: 'bg-gradient-to-br from-[#FCF1E3] via-[#F7F8F3] to-[#DBE9E0]',
    containerClass: 'bg-white/90 backdrop-blur-2xl rounded-[32px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-white',
    titleClass: 'text-[#111827] border-b border-black/5 pb-6 mb-6 font-black tracking-tight',
    itemClass: 'text-[#374151] font-medium',
    linkClass: 'text-[#047857] font-mono text-[11px] no-underline hover:text-[#065F46] bg-[#DBE9E0]/50 px-3 py-1.5 rounded-full font-bold',
    footerClass: 'border-black/5 text-[#6B7280] font-medium',
    fontFamily: 'font-sans',
    accentColor: '#047857',
    showWatermark: true,
    palette: { bg: '#F7F8F3', surface: '#FFFFFF', ink: '#111827', muted: '#6B7280', accent: '#047857', border: '#E5E7EB' },
  },
  {
    id: 'ifai-red',
    name: 'IFAI 红',
    bgClass: 'bg-[#DA282A]',
    containerClass: 'bg-white rounded-[28px] shadow-[0_24px_60px_-20px_rgba(105,0,0,0.55)]',
    titleClass: 'text-black border-b-2 border-[#DA282A] pb-5 mb-8 font-black tracking-tight',
    itemClass: 'text-[#48494C] font-medium',
    linkClass: 'text-[#DA282A] font-mono text-[11px] no-underline bg-[#FBE3E3] px-2 py-0.5 rounded',
    footerClass: 'border-black/10 text-[#606266]',
    fontFamily: 'font-sans',
    accentColor: '#DA282A',
    showWatermark: true,
    palette: { bg: '#DA282A', surface: '#FFFFFF', ink: '#000000', muted: '#606266', accent: '#DA282A', border: '#F3D0D0' },
  },
  {
    id: 'newspaper',
    name: '报刊黑白',
    bgClass: 'bg-[#E9E5DC]',
    containerClass: 'bg-[#FBFAF6] border-y-[6px] border-double border-black shadow-none rounded-none',
    titleClass: 'text-black border-b border-black pb-4 mb-8 font-black tracking-tight text-center font-serif',
    itemClass: 'text-[#1F1F1F]',
    linkClass: 'text-[#555] font-mono text-[11px] underline decoration-1 underline-offset-2',
    footerClass: 'border-black text-[#333]',
    fontFamily: 'font-serif',
    accentColor: '#000000',
    showWatermark: false,
    palette: { bg: '#E9E5DC', surface: '#FBFAF6', ink: '#111111', muted: '#555555', accent: '#B91C1C', border: '#111111' },
  },
  {
    id: 'terminal',
    name: '终端绿',
    bgClass: 'bg-[#050A05]',
    containerClass: 'bg-[#0A140C] border border-[#1F4D2A] rounded-lg shadow-[0_0_40px_rgba(34,197,94,0.12)]',
    titleClass: 'text-[#4ADE80] border-b border-dashed border-[#1F4D2A] pb-5 mb-8 font-bold',
    itemClass: 'text-[#C8F7D4]',
    linkClass: 'text-[#22C55E] font-mono text-[11px] underline decoration-dotted',
    footerClass: 'border-[#1F4D2A] text-[#4ADE80]/70',
    fontFamily: 'font-mono',
    accentColor: '#4ADE80',
    showWatermark: false,
    palette: { bg: '#050A05', surface: '#0A140C', ink: '#C8F7D4', muted: '#6EBF85', accent: '#4ADE80', border: '#1F4D2A' },
  },
  {
    id: 'zen-white',
    name: '留白',
    bgClass: 'bg-[#F7F6F2]',
    containerClass: 'bg-[#F7F6F2] shadow-none border-0',
    titleClass: 'text-[#222] pb-6 mb-10 font-medium tracking-[0.08em] border-b border-[#222]/10',
    itemClass: 'text-[#444] font-light tracking-wide',
    linkClass: 'text-[#999] font-sans text-[11px] no-underline',
    footerClass: 'border-[#222]/10 text-[#999] font-normal',
    fontFamily: 'font-serif',
    accentColor: '#B4532A',
    showWatermark: false,
    palette: { bg: '#F7F6F2', surface: '#F7F6F2', ink: '#222222', muted: '#999999', accent: '#B4532A', border: '#E3E1DA' },
  },
  {
    id: 'magazine-blue',
    name: '杂志蓝',
    bgClass: 'bg-[#1240E0]',
    containerClass: 'bg-white rounded-none shadow-[12px_12px_0_0_#0A1A66]',
    titleClass: 'text-[#0A1A66] border-b-4 border-[#1240E0] pb-5 mb-8 font-black tracking-tight',
    itemClass: 'text-[#1E293B]',
    linkClass: 'text-[#1240E0] font-mono text-[11px] no-underline border-b border-[#1240E0]/30',
    footerClass: 'border-[#0A1A66]/15 text-[#475569]',
    fontFamily: 'font-sans',
    accentColor: '#1240E0',
    showWatermark: false,
    palette: { bg: '#1240E0', surface: '#FFFFFF', ink: '#0A1A66', muted: '#475569', accent: '#1240E0', border: '#DCE4FF' },
  },
  {
    id: 'morandi',
    name: '莫兰迪',
    bgClass: 'bg-gradient-to-b from-[#C9B8A8] to-[#A9B4A4]',
    containerClass: 'bg-[#F3EFEA] rounded-[20px] shadow-[0_16px_40px_-18px_rgba(60,50,40,0.45)]',
    titleClass: 'text-[#4E4038] border-b border-[#4E4038]/15 pb-5 mb-8 font-bold tracking-tight',
    itemClass: 'text-[#5E534C]',
    linkClass: 'text-[#7A8C76] font-mono text-[11px] no-underline bg-[#E3E8DF] px-2 py-0.5 rounded-full',
    footerClass: 'border-[#4E4038]/15 text-[#8A7D73]',
    fontFamily: 'font-sans',
    accentColor: '#8C6E5D',
    showWatermark: false,
    palette: { bg: '#C9B8A8', surface: '#F3EFEA', ink: '#4E4038', muted: '#8A7D73', accent: '#8C6E5D', border: '#DDD4CB' },
  },
  {
    id: 'midnight-gold',
    name: '午夜墨',
    bgClass: 'bg-[#14161B]',
    containerClass: 'bg-[#1C1F26] rounded-2xl border border-white/5 shadow-2xl',
    titleClass: 'text-[#F5F1E8] border-b border-white/10 pb-5 mb-8 font-bold tracking-tight',
    itemClass: 'text-[#C9C5BC]',
    linkClass: 'text-[#E8B04A] font-mono text-[11px] no-underline',
    footerClass: 'border-white/10 text-[#8E8A82]',
    fontFamily: 'font-serif',
    accentColor: '#E8B04A',
    showWatermark: false,
    palette: { bg: '#14161B', surface: '#1C1F26', ink: '#F5F1E8', muted: '#8E8A82', accent: '#E8B04A', border: '#2C3039' },
  }
];
