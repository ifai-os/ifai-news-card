import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown, { Components } from 'react-markdown';
import { ThemePalette } from '../types';

// 公众号编辑器只保留行内样式（class 和 <style> 都会被删），所以文章另外按主题的纯色值排一份带 style 的 HTML，
// 复制后直接粘进公众号后台。tests/wechat.test.tsx 测。

const FONT = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

export const wechatHtml = (markdown: string, p: ThemePalette): string => {
  // 公众号正文是白底：深色主题的浅色字放在白底上看不清，所以正文颜色固定深色，只借用主题的强调色。
  const ink = '#1F2328';
  const muted = '#6B7280';
  const accent = p.accent;
  let section = 0;
  let quoteCount = 0;
  const c: Components = {
    h1: ({ node, ...props }) => <h1 style={{ fontSize: '24px', fontWeight: 800, lineHeight: 1.35, color: ink, margin: '0 0 16px' }} {...props} />,
    h2: ({ node, children }) => {
      section += 1;
      return (
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: ink, margin: '32px 0 14px', lineHeight: 1.4 }}>
          <span style={{ color: accent, fontFamily: 'Menlo, monospace', fontSize: '14px', marginRight: '8px' }}>{String(section).padStart(2, '0')}</span>
          {children}
        </h2>
      );
    },
    h3: ({ node, ...props }) => <h3 style={{ fontSize: '16px', fontWeight: 700, color: ink, margin: '24px 0 10px' }} {...props} />,
    p: ({ node, ...props }) => <p style={{ fontSize: '16px', lineHeight: 1.8, color: ink, margin: '0 0 18px', textAlign: 'justify', letterSpacing: '0.5px' }} {...props} />,
    strong: ({ node, ...props }) => <strong style={{ color: accent, fontWeight: 700 }} {...props} />,
    a: ({ node, ...props }) => <a style={{ color: accent, textDecoration: 'none', borderBottom: `1px solid ${accent}`, wordBreak: 'break-all' }} {...props} />,
    ul: ({ node, ...props }) => <ul style={{ paddingLeft: '20px', margin: '0 0 18px', color: ink }} {...props} />,
    ol: ({ node, ...props }) => <ol style={{ paddingLeft: '20px', margin: '0 0 18px', color: ink }} {...props} />,
    li: ({ node, ...props }) => <li style={{ fontSize: '16px', lineHeight: 1.8, marginBottom: '6px' }} {...props} />,
    blockquote: ({ node, children }) => {
      quoteCount += 1;
      // 第一段引用是导语，之后的是金句。
      return quoteCount === 1 ? (
        <blockquote style={{ margin: '0 0 24px', padding: '4px 0 4px 14px', borderLeft: `3px solid ${accent}`, color: muted, fontSize: '15px' }}>{children}</blockquote>
      ) : (
        <blockquote style={{ margin: '28px 0', padding: '16px 8px', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB', textAlign: 'center', fontWeight: 700, fontSize: '17px', color: ink }}>{children}</blockquote>
      );
    },
    hr: () => <hr style={{ border: 0, borderTop: '1px solid #E5E7EB', margin: '28px 0' }} />,
    img: ({ node, ...props }) => <img style={{ maxWidth: '100%', borderRadius: '6px' }} {...props} />,
  };
  const body = renderToStaticMarkup(<ReactMarkdown components={c}>{markdown}</ReactMarkdown>);
  return `<section style="font-family: ${FONT.replace(/"/g, "'")}; padding: 0 4px;">${body}</section>`;
};

/** 写进剪贴板：富文本给公众号，纯文本给别处。 */
export const copyWechatHtml = async (html: string, plain: string) => {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    await navigator.clipboard.write([
      new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([plain], { type: 'text/plain' }) }),
    ]);
    return;
  }
  await navigator.clipboard.writeText(plain);
};
