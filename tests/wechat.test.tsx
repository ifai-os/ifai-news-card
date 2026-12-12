import { describe, expect, it } from 'vitest';
import { wechatHtml } from '../components/wechatHtml';
import { THEMES } from '../constants';

const md = '# 标题\n\n> 导语一句。\n\n## 第一节\n\n正文里有**重点**和[链接](https://example.com)。\n\n> 金句。\n\n## 第二节\n\n- 一\n- 二';

describe('wechatHtml', () => {
  const html = wechatHtml(md, THEMES.find((t) => t.id === 'ifai-red')!.palette!);

  it('uses inline styles only: no class attribute and no <style> element', () => {
    expect(html).not.toMatch(/\sclass=/);
    expect(html).not.toContain('<style');
    expect(html).toContain('style="');
  });

  it('numbers the sections and colours emphasis with the theme accent', () => {
    expect(html).toContain('>01</span>第一节');
    expect(html).toContain('>02</span>第二节');
    expect(html).toMatch(/<strong style="color:#DA282A/);
  });

  it('styles the first quote as the lead and later ones as pull quotes', () => {
    const quotes = html.match(/<blockquote style="[^"]*"/g)!;
    expect(quotes).toHaveLength(2);
    expect(quotes[0]).toContain('border-left');
    expect(quotes[1]).toContain('text-align:center');
  });

  it('keeps the text dark on a dark theme, since the WeChat page is white', () => {
    const dark = wechatHtml('正文', THEMES.find((t) => t.id === 'dark-neon')!.palette!);
    expect(dark).toContain('color:#1F2328');
  });
});

describe('themes', () => {
  it('every built-in theme has a palette and a unique id', () => {
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
    for (const t of THEMES) expect(t.palette, t.id).toBeDefined();
  });
});
