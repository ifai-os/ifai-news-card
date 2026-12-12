import React, { forwardRef, useMemo, useState, useEffect } from 'react';
import ReactMarkdown, { Components } from 'react-markdown';
import { ThemeConfig, ThemePalette, WatermarkSettings } from '../types';
import { CANVASES, CanvasId, LayoutMode, extractTags } from '../layouts';

interface PreviewCardProps {
  content: string;
  theme: ThemeConfig;
  scale: number;
  width: number;
  footerText: string;
  watermarkSettings: WatermarkSettings;
  avatarImage: string | null;
  lineHeight: number;
  layout: LayoutMode;
  canvas: CanvasId;
  /** 分页图文：第几页 / 共几页。 */
  page?: { index: number; total: number };
}

export const paletteOf = (theme: ThemeConfig): ThemePalette =>
  theme.palette ?? { bg: '#F1F5F9', surface: '#FFFFFF', ink: '#0F172A', muted: '#64748B', accent: theme.accentColor, border: '#E2E8F0' };

// 版式自己的排版规则。颜色都用主题的 CSS 变量，换主题就跟着换。
const LAYOUT_CSS = `
.nc-article h1 { font-size: 1.9em; line-height: 1.2; letter-spacing: -0.01em; }
.nc-article h1 + blockquote { border: 0; background: none; font-style: normal; padding: 0 0 0 1em; margin: 0 0 2em;
  border-left: 3px solid var(--nc-accent); font-size: 1.05em; color: var(--nc-muted); }
.nc-article h2 { counter-increment: nc-sec; font-size: 1.25em; margin: 2em 0 0.8em; padding: 0; border: 0; display: flex; align-items: baseline; gap: 0.6em; }
.nc-article h2::before { content: counter(nc-sec, decimal-leading-zero); color: var(--nc-accent); font-family: 'JetBrains Mono', monospace; font-size: 0.75em; font-weight: 700; }
.nc-article p { margin: 0 0 1.1em; text-align: justify; }
.nc-article blockquote { border: 0; background: none; text-align: center; font-size: 1.2em; font-weight: 700; margin: 1.8em 0;
  padding: 1em 0.5em; border-top: 1px solid var(--nc-border); border-bottom: 1px solid var(--nc-border); color: var(--nc-ink); font-style: normal; }
.nc-article ul, .nc-article ol { padding-left: 1.2em; margin: 0 0 1.1em; }
.nc-article li { list-style: disc; margin-bottom: 0.4em; }
.nc-article li::marker { color: var(--nc-accent); }

.nc-quote { display: flex; flex-direction: column; justify-content: center; height: 100%; }
.nc-quote blockquote { border: 0; background: none; padding: 0; margin: 0; font-style: normal; font-size: 1.7em; line-height: 1.45; font-weight: 800; color: var(--nc-ink); position: relative; }
.nc-quote blockquote::before { content: '“'; display: block; font-size: 3em; line-height: 0.6; height: 0.45em; color: var(--nc-accent); font-family: Georgia, serif; }
.nc-quote p { margin: 0; }
.nc-quote blockquote + p, .nc-quote > div > p { margin-top: 1.4em; font-size: 0.95em; color: var(--nc-muted); text-align: right; }

.nc-cover { display: flex; flex-direction: column; height: 100%; }
.nc-cover h1 { font-size: 2.5em; line-height: 1.15; font-weight: 900; border: 0; padding: 0; margin: 0.2em 0 0.4em; display: block; letter-spacing: -0.02em; }
.nc-strong { color: var(--nc-accent); }
.nc-cover h1 strong { color: inherit; background: linear-gradient(transparent 58%, color-mix(in srgb, var(--nc-accent) 38%, transparent) 58%); padding: 0 0.1em; }
.nc-thread-cover { display: flex; flex-direction: column; justify-content: center; height: 100%; }
.nc-cover blockquote { border: 0; background: none; padding: 0; margin: 0 0 1.6em; font-style: normal; font-size: 1.15em; font-weight: 600; color: var(--nc-muted); }
.nc-cover ul { margin: 0; padding: 0; display: grid; gap: 0.7em; }
.nc-cover li { list-style: none; display: flex; gap: 0.6em; align-items: center; font-weight: 700; font-size: 1.05em; color: var(--nc-ink); }
.nc-cover li::before { content: ''; flex: none; width: 0.55em; height: 0.55em; border-radius: 2px; background: var(--nc-accent); }
.nc-cover p { margin: 0 0 0.8em; }

.nc-thread h1 { font-size: 2.1em; line-height: 1.2; border: 0; padding: 0; margin: 0 0 0.5em; display: block; }
.nc-thread h1 + blockquote { border: 0; background: none; padding: 0; font-style: normal; font-size: 1.1em; color: var(--nc-muted); }
.nc-thread h2 { font-size: 1.5em; border: 0; padding: 0 0 0.4em; margin: 0 0 0.8em; border-bottom: 3px solid var(--nc-accent); display: inline-block; }
.nc-thread p { margin: 0 0 1em; font-size: 1.1em; }
.nc-thread ul { padding: 0; display: grid; gap: 0.6em; }
.nc-thread li { list-style: none; padding: 0.7em 0.9em; border-radius: 10px; background: color-mix(in srgb, var(--nc-accent) 10%, transparent); font-weight: 600; }
`;

const listComponents = (theme: ThemeConfig, lineHeight: number): Components => ({
  h1: ({ node, ...props }) => (
    <h1 className={`text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3 ${theme.titleClass}`} style={{ lineHeight: 1.25 }}>
      {theme.avatarDecoration && <span className="flex-shrink-0 opacity-90">{theme.avatarDecoration}</span>}
      <span {...props} />
      {theme.avatarDecoration && <span className="flex-shrink-0 opacity-90 transform scale-x-[-1]">{theme.avatarDecoration}</span>}
    </h1>
  ),
  h2: ({ node, ...props }) => <h2 className={`text-xl md:text-2xl font-bold tracking-tight mt-6 mb-3 ${theme.titleClass}`} style={{ lineHeight: 1.3 }} {...props} />,
  h3: ({ node, ...props }) => <h3 className={`text-lg md:text-xl font-bold tracking-tight mt-5 mb-2.5 ${theme.titleClass}`} style={{ lineHeight: 1.3 }} {...props} />,
  p: ({ node, ...props }) => <p className="mb-3.5 opacity-95 break-words" style={{ lineHeight }} {...props} />,
  ul: ({ node, ...props }) => <ul className="space-y-3.5 my-3" {...props} />,
  ol: ({ node, ...props }) => <ol className="space-y-3.5 my-3 list-decimal list-inside" {...props} />,
  li: ({ node, ...props }) => <li className={`leading-normal ${theme.itemClass}`} style={{ lineHeight }} {...props} />,
  strong: ({ node, ...props }) => <strong className="font-extrabold opacity-100 px-0.5 rounded-sm" style={{ color: theme.accentColor }} {...props} />,
  a: ({ node, ...props }) => (
    <a className={`inline-flex items-center gap-1.5 max-w-full break-all opacity-80 text-[0.85em] my-0.5 font-mono ${theme.linkClass}`} target="_blank" rel="noopener noreferrer" {...props} />
  ),
  blockquote: ({ node, ...props }) => (
    <blockquote className="border-l-4 pl-4 italic opacity-85 my-4 bg-black/5 p-3 rounded-r text-[0.95em]" style={{ borderColor: theme.accentColor, lineHeight: 1.5 }} {...props} />
  ),
});

// 文章、金句、封面、分页：标题用主题的标题样式，正文颜色交给版式 CSS。
const proseComponents = (theme: ThemeConfig, lineHeight: number): Components => ({
  h1: ({ node, ...props }) => <h1 className={`font-black tracking-tight ${theme.titleClass}`} {...props} />,
  h2: ({ node, ...props }) => <h2 className="font-bold tracking-tight" style={{ color: 'var(--nc-ink)' }} {...props} />,
  h3: ({ node, ...props }) => <h3 className="font-bold mt-4 mb-2" style={{ color: 'var(--nc-ink)' }} {...props} />,
  p: ({ node, ...props }) => <p className={`break-words ${theme.itemClass}`} style={{ lineHeight }} {...props} />,
  li: ({ node, ...props }) => <li className={theme.itemClass} style={{ lineHeight }} {...props} />,
  strong: ({ node, ...props }) => <strong className="font-extrabold nc-strong" {...props} />,
  a: ({ node, ...props }) => <a className={`break-all ${theme.linkClass}`} target="_blank" rel="noopener noreferrer" {...props} />,
});

export const PreviewCard = forwardRef<HTMLDivElement, PreviewCardProps>(
  ({ content, theme, scale, width, footerText, watermarkSettings, avatarImage, lineHeight, layout, canvas, page }, ref) => {
    const [imgError, setImgError] = useState(false);
    useEffect(() => { setImgError(false); }, [avatarImage]);

    const ratio = CANVASES.find((c) => c.id === canvas)?.ratio ?? null;
    const fixed = ratio !== null;
    const palette = paletteOf(theme);

    // 裸链接转成 Markdown 链接；封面版式最后一行的 #标签单独排。
    const { body, tags } = useMemo(() => (layout === 'cover' ? extractTags(content) : { body: content, tags: [] as string[] }), [content, layout]);
    const processedContent = useMemo(() => {
      // 文章类版式里，贴进来的原文常常只用单个换行分段：当成段落。
      const paragraphs = layout === 'list' ? body : body.replace(/([^\n])\n(?=[^\n\s>#\-*+\d|])/g, '$1\n\n');
      return paragraphs.replace(/(^|[\s\n])(https?:\/\/[^\s]+)/g, '$1[$2]($2)');
    }, [body, layout]);

    const renderWatermark = () => {
      if (!watermarkSettings.show) return null;
      const text = footerText ? `@${footerText}` : '@IFAI';
      const items = Array.from({ length: 600 }).map((_, i) => (
        <span key={i} className="whitespace-nowrap font-bold select-none" style={{ fontSize: `${watermarkSettings.size}px`, color: theme.accentColor }}>{text}</span>
      ));
      return (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <div className="absolute inset-[-150%] w-[400%] h-[400%] flex flex-wrap items-center justify-center"
            style={{ transform: 'rotate(-25deg)', gap: `${watermarkSettings.gap}px`, opacity: watermarkSettings.opacity }}>
            {items}
          </div>
        </div>
      );
    };

    const hasAvatar = avatarImage && !imgError;
    const layoutClass = layout === 'list' ? '' : `nc-${layout}`;
    const components = layout === 'list' ? listComponents(theme, lineHeight) : proseComponents(theme, lineHeight);
    // 固定比例的画布字号按宽度算，保证 390px 和 600px 宽排出来一样。
    const fontSize = fixed ? `${(width / 540) * scale}rem` : `${scale}rem`;

    return (
      <div
        ref={ref}
        className="mx-auto transition-[width] duration-300 ease-in-out relative flex flex-col"
        style={{
          width: `${width}px`,
          height: fixed ? `${Math.round(width * ratio!)}px` : undefined,
          ['--nc-ink' as string]: palette.ink,
          ['--nc-muted' as string]: palette.muted,
          ['--nc-accent' as string]: palette.accent,
          ['--nc-border' as string]: palette.border,
        } as React.CSSProperties}
      >
        <style>{LAYOUT_CSS}</style>
        <div className={`absolute inset-0 z-0 ${theme.bgClass}`}></div>

        <div className={`relative z-10 flex-1 flex flex-col ${fixed ? 'p-5 min-h-0' : 'p-6 md:p-8'}`}>
          <div
            className={`w-full rounded-xl ${theme.containerClass} ${theme.fontFamily} relative overflow-hidden flex flex-col ${fixed ? 'flex-1 min-h-0 p-8' : 'p-8 md:p-10'}`}
            style={{ fontSize, lineHeight, counterReset: 'nc-sec' }}
          >
            {renderWatermark()}

            {page && page.total > 1 && (
              <div className="absolute top-5 right-6 z-20 font-mono text-xs font-bold" style={{ color: palette.muted }}>
                {page.index + 1} / {page.total}
              </div>
            )}

            <div className={`relative z-10 flex-1 min-h-0 ${layoutClass}`}>
              <div className={layout === 'thread' && /^\s*#\s/.test(content) ? 'nc-thread-cover' : layout === 'quote' ? '' : 'h-full'}>
                <ReactMarkdown components={components}>{processedContent}</ReactMarkdown>
              </div>
            </div>

            {tags.length > 0 && (
              <div className="relative z-10 flex flex-wrap gap-2 mt-4">
                {tags.map((t) => (
                  <span key={t} className="px-3 py-1 rounded-full text-[0.75em] font-bold" style={{ background: palette.accent, color: palette.surface }}>{t}</span>
                ))}
              </div>
            )}

            <div className={`relative z-10 ${fixed ? 'mt-6 pt-4' : 'mt-12 pt-6'} border-t flex items-center justify-between text-sm font-semibold tracking-wide ${theme.footerClass}`} style={{ fontSize: fixed ? '0.75em' : undefined }}>
              <div className="flex items-center gap-3">
                <div className="relative">
                  {hasAvatar && (
                    <img src={avatarImage!} alt="头像" className="w-8 h-8 rounded-full object-cover border border-current shadow-sm" onError={() => setImgError(true)} />
                  )}
                  {theme.avatarDecoration && (
                    <div className="absolute -top-1.5 -right-1.5 text-lg pointer-events-none select-none drop-shadow-sm">{theme.avatarDecoration}</div>
                  )}
                  {!hasAvatar && !theme.avatarDecoration && <span className="opacity-50">@</span>}
                </div>
                <span>{footerText || 'IFAI'}</span>
              </div>
              <span className="opacity-80 font-mono text-xs uppercase">{new Date().toLocaleDateString('zh-CN')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PreviewCard.displayName = 'PreviewCard';
