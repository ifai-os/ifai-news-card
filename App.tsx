import React, { useState, useRef, useCallback, useEffect } from 'react';
import { toPng } from 'html-to-image';
import { INITIAL_TEXT, THEMES, DEFAULT_AVATAR, FALLBACK_MODELS, DEFAULT_MODEL_ID } from './constants';
import { ThemeConfig, WatermarkSettings, ModelOption } from './types';
import { layoutWithModel, getTrendingTopics, generateThemeFromTopic, fetchAvailableModels } from './services/layoutModel';
import { CanvasId, LayoutMode, getLayout, isSampleText, quickFormat, splitPages } from './layouts';
import { wechatHtml, copyWechatHtml } from './components/wechatHtml';
import { paletteOf } from './components/PreviewCard';
import { Editor } from './components/Editor';
import { PreviewCard } from './components/PreviewCard';
import { Controls } from './components/Controls';
import { Sparkles, AlertTriangle, User, Dices, Loader2, Check, RefreshCw, ExternalLink, Palette, Wand2 } from 'lucide-react';

type DownloadPhase = 'idle' | 'fonts' | 'rendering';

const App: React.FC = () => {
  const [content, setContent] = useState<string>(INITIAL_TEXT);
  const [theme, setTheme] = useState<ThemeConfig>(THEMES.find(t => t.id === 'caramel-pop') || THEMES[0]);
  const [customThemes, setCustomThemes] = useState<ThemeConfig[]>([]);
  const [scale, setScale] = useState<number>(1.15);
  const [lineHeight, setLineHeight] = useState<number>(1.6);
  const [width, setWidth] = useState<number>(550);
  const [layout, setLayoutState] = useState<LayoutMode>('list');
  const [canvas, setCanvas] = useState<CanvasId>('auto');
  const [notice, setNotice] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const [footerText, setFooterText] = useState<string>("产品君");
  const [avatarImage, setAvatarImage] = useState<string | null>(DEFAULT_AVATAR);
  
  const [watermarkSettings, setWatermarkSettings] = useState<WatermarkSettings>({
    show: false,
    size: 20,
    gap: 80,
    opacity: 0.08
  });
  
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [downloadPhase, setDownloadPhase] = useState<DownloadPhase>('idle');
  const [hasOptimized, setHasOptimized] = useState(false);
  
  // Modal states
  const [showOptWarning, setShowOptWarning] = useState(false);
  const [showAvatarWarning, setShowAvatarWarning] = useState(false);
  const [showLuckyModal, setShowLuckyModal] = useState(false);
  
  // Lucky feature states
  const [luckyTopics, setLuckyTopics] = useState<string[]>([]);
  const [luckySources, setLuckySources] = useState<{ uri: string, title: string }[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [isGeneratingTheme, setIsGeneratingTheme] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<ThemeConfig | null>(null);
  const [previewDecorations, setPreviewDecorations] = useState<string[]>([]);
  
  // Models state - dynamically fetched from server, defaulting to 'gemini-flash-latest'
  const [models, setModels] = useState<ModelOption[]>(FALLBACK_MODELS);
  const [selectedModel, setSelectedModel] = useState<string>(DEFAULT_MODEL_ID);
  const [isLoadingModels, setIsLoadingModels] = useState(false);

  const loadServerModels = useCallback(async () => {
    setIsLoadingModels(true);
    try {
      const serverModels = await fetchAvailableModels();
      if (serverModels && serverModels.length > 0) {
        setModels(serverModels);
        setSelectedModel(prev => {
          const exists = serverModels.some(m => m.id === prev);
          if (exists) return prev;
          const defaultOpt = serverModels.find(m => m.id === DEFAULT_MODEL_ID);
          return defaultOpt ? defaultOpt.id : serverModels[0].id;
        });
      }
    } catch (err) {
      console.warn("Failed to dynamically load models:", err);
    } finally {
      setIsLoadingModels(false);
    }
  }, []);

  useEffect(() => {
    loadServerModels();
  }, [loadServerModels]);

  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pages = splitPages(layout, content);

  // 换版式时带上它的画布和宽度；编辑区还是示例文字（或空）就换成新版式的示例。
  const setLayout = (next: LayoutMode) => {
    const def = getLayout(next);
    setLayoutState(next);
    setCanvas(def.canvas);
    setWidth(def.width);
    if (!content.trim() || isSampleText(content)) {
      // 文章示例是原文：先按规则排一遍，预览一打开就是排好的样子；AI 排版会在这基础上重排。
      setContent(next === 'article' ? quickFormat('article', def.sample) : def.sample);
      setHasOptimized(next !== 'list');
    }
  };

  useEffect(() => {
    if (!isOptimizing) return;
    setWaitSeconds(0);
    const timer = window.setInterval(() => setWaitSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isOptimizing]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), notice.kind === 'error' ? 9000 : 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleQuickFormat = () => {
    setContent(quickFormat(layout, content || getLayout(layout).sample));
    setHasOptimized(true);
    setNotice({ kind: 'info', text: `已按「${getLayout(layout).name}」规则整理（没有调用模型）。` });
  };

  const handleCopyWechat = async () => {
    try {
      await copyWechatHtml(wechatHtml(content, paletteOf(theme)), content);
      setNotice({ kind: 'info', text: '已复制。打开公众号后台的编辑器，直接粘贴即可。' });
    } catch {
      setNotice({ kind: 'error', text: '浏览器不让写剪贴板，请换用 Chrome 或在独立页面打开。' });
    }
  };

  const handleEditorChange = (newContent: string) => {
    setContent(newContent);
    setHasOptimized(false);
  };

  const handleOptimize = async () => {
    setShowOptWarning(false);
    setIsOptimizing(true);
    const sourceText = content || getLayout(layout).sample;
    try {
      setContent(await layoutWithModel(layout, sourceText, selectedModel));
      setHasOptimized(true);
    } catch (error: any) {
      console.error(error);
      setNotice({ kind: 'error', text: error?.message || 'AI 排版失败，请稍后重试，或先用「快速排版」。' });
    } finally {
      setIsOptimizing(false);
    }
  };

  const fetchTopics = async () => {
    setIsLoadingTopics(true);
    setSelectedTopic(null);
    setPreviewTheme(null);
    setPreviewDecorations([]);
    try {
      const data = await getTrendingTopics(selectedModel);
      setLuckyTopics(data.topics);
      setLuckySources(data.sources);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingTopics(false);
    }
  };

  const handleLuckyClick = () => {
    setShowLuckyModal(true);
    if (luckyTopics.length === 0) {
      fetchTopics();
    }
  };

  const handleTopicSelect = async (topic: string) => {
    setSelectedTopic(topic);
    setIsGeneratingTheme(true);
    try {
      const result = await generateThemeFromTopic(topic, selectedModel);
      setPreviewTheme(result.theme);
      setPreviewDecorations(result.decorations);
    } catch (e) {
      console.error(e);
      setNotice({ kind: 'error', text: '生成主题失败，请重试。' });
    } finally {
      setIsGeneratingTheme(false);
    }
  };

  const handleRegenerateTheme = () => {
    if (selectedTopic) handleTopicSelect(selectedTopic);
  };

  const applyLuckyTheme = () => {
    if (previewTheme) {
      setCustomThemes(prev => [previewTheme, ...prev]);
      setTheme(previewTheme);
      setShowLuckyModal(false);
      setPreviewTheme(null);
      setSelectedTopic(null);
      setPreviewDecorations([]);
    }
  };

  const performDownload = async () => {
    const nodes = pageRefs.current.slice(0, pages.length).filter((n): n is HTMLDivElement => Boolean(n));
    if (nodes.length === 0) return;
    setDownloadPhase('fonts');
    try {
      await document.fonts.ready;
      setDownloadPhase('rendering');
      const stamp = Date.now();
      for (const [i, node] of nodes.entries()) {
        // 固定比例的画布按 1080 宽导出；长图按 4 倍。
        const pixelRatio = canvas === 'auto' ? 4 : 1080 / width;
        const dataUrl = await toPng(node, {
          cacheBust: true,
          pixelRatio,
          backgroundColor: paletteOf(theme).bg,
        });
        const link = document.createElement('a');
        link.download = `${getLayout(layout).name}-${stamp}${nodes.length > 1 ? `-${i + 1}` : ''}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      console.error('Download failed:', err);
      setNotice({ kind: 'error', text: '生成图片失败，请重试。' });
    } finally {
      setDownloadPhase('idle');
    }
  };

  const handleDownloadClick = useCallback(() => {
    if (!hasOptimized) {
      setShowOptWarning(true);
      return;
    } 
    if (!avatarImage) {
      setShowAvatarWarning(true);
      return;
    }
    performDownload();
  }, [hasOptimized, avatarImage, performDownload]);

  const Modal = ({ isOpen, title, desc, icon: Icon, actions, children }: any) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-6 animate-in fade-in duration-300">
        <div className="bg-white rounded-[2.5rem] shadow-premium max-w-lg w-full p-8 md:p-10 transform animate-in zoom-in-95 duration-200 border border-slate-100 flex flex-col items-center text-center max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 shadow-inner flex-shrink-0">
               <Icon size={28} strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">{title}</h3>
            {desc && <p className="text-slate-400 mb-8 text-sm font-medium leading-relaxed">{desc}</p>}
            
            {children}

            <div className="flex flex-col gap-3 w-full mt-8">
                {actions}
            </div>
        </div>
      </div>
    );
  };

  const getDownloadButtonText = () => {
    switch (downloadPhase) {
      case 'fonts': return '准备资源...';
      case 'rendering': return '正在渲染...';
      default: return '导出高清卡片';
    }
  };

  return (
    <div className="h-screen bg-white text-slate-900 font-sans selection:bg-indigo-100 flex flex-col overflow-hidden">
      
      <header className="bg-white border-b border-slate-100 z-50 flex-shrink-0 relative h-16">
        <div className="px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-default">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-soft group-hover:rotate-12 transition-transform duration-500">
              <Sparkles size={20} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-slate-900">AI 排版工坊</h1>
              <p className="text-[10px] font-bold text-slate-400 -mt-0.5">文章排版 · 海报 · 封面</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-2.5 py-1 shadow-sm hover:border-indigo-200 transition-colors">
                {isLoadingModels ? (
                  <Loader2 size={10} className="text-indigo-600 animate-spin" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="已连接"></span>
                )}
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider hidden sm:inline">模型:</span>
                <select 
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="text-xs font-bold text-slate-700 bg-transparent border-none outline-none cursor-pointer hover:text-indigo-600 transition-colors appearance-none pr-4 relative"
                  style={{ backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' fill=\'none\' stroke=\'%236366F1\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 4-4H2z\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right center' }}
                  title="选择处理模型（动态从服务器获取）"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.badge ? `(${m.badge})` : ''}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => loadServerModels()}
                  disabled={isLoadingModels}
                  title="从服务器刷新模型列表"
                  className="p-0.5 text-slate-400 hover:text-indigo-600 disabled:opacity-40 transition-colors"
                >
                  <RefreshCw size={11} className={isLoadingModels ? 'animate-spin text-indigo-600' : ''} />
                </button>
             </div>

          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-row overflow-hidden bg-slate-50">
        <div className="w-[480px] flex-shrink-0 border-r border-slate-100 shadow-soft z-10">
            <Editor 
              content={content} 
              onChange={handleEditorChange} 
              onOptimize={handleOptimize}
              onQuickFormat={handleQuickFormat}
              layoutName={getLayout(layout).name}
              isOptimizing={isOptimizing}
              selectedModel={selectedModel}
              models={models}
            />
        </div>

        <div className="flex-1 relative overflow-hidden flex flex-col">
           <div className="absolute inset-0 pattern-grid opacity-100 pointer-events-none"></div>
           <div className="w-full h-full overflow-auto flex p-12 items-start justify-center custom-scrollbar">
              <div className="flex flex-col gap-8">
                {pages.map((pageText, i) => (
                  <div key={i} className="flex-shrink-0 shadow-premium rounded-xl overflow-hidden bg-white ring-8 ring-white/10">
                    <PreviewCard
                      ref={(node) => { pageRefs.current[i] = node; }}
                      content={pageText}
                      theme={theme}
                      scale={scale}
                      width={width}
                      lineHeight={lineHeight}
                      footerText={footerText}
                      watermarkSettings={watermarkSettings}
                      avatarImage={avatarImage}
                      layout={layout}
                      canvas={canvas}
                      page={{ index: i, total: pages.length }}
                    />
                  </div>
                ))}
              </div>
           </div>
        </div>

        <div className="w-[340px] flex-shrink-0 z-10">
             <Controls 
                layout={layout}
                setLayout={setLayout}
                canvas={canvas}
                setCanvas={setCanvas}
                onCopyWechat={handleCopyWechat}
                currentTheme={theme} 
                setTheme={setTheme}
                customThemes={customThemes}
                scale={scale}
                setScale={setScale}
                width={width}
                setWidth={setWidth}
                lineHeight={lineHeight}
                setLineHeight={setLineHeight}
                footerText={footerText}
                setFooterText={setFooterText}
                watermarkSettings={watermarkSettings}
                setWatermarkSettings={setWatermarkSettings}
                avatarImage={avatarImage}
                setAvatarImage={setAvatarImage}
                onDownload={handleDownloadClick}
                onLuckyClick={handleLuckyClick}
                isDownloading={downloadPhase !== 'idle'}
                downloadButtonText={getDownloadButtonText()}
              />
        </div>
      </main>
      
      {notice && (
        <div role="status" className={`fixed top-20 left-1/2 -translate-x-1/2 z-[120] max-w-xl px-5 py-3 rounded-2xl shadow-premium text-sm font-bold ${notice.kind === 'error' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-900 text-white'}`}>
          {notice.text}
        </div>
      )}
      {isOptimizing && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-5 py-3 rounded-2xl bg-white border border-slate-200 shadow-premium text-sm font-bold text-slate-600 flex items-center gap-3">
          <Loader2 size={16} className="animate-spin text-indigo-600" />
          {`AI 正在按「${getLayout(layout).name}」排版… ${waitSeconds} 秒`}
          {waitSeconds > 20 && <span className="text-xs font-medium text-slate-400">Studio 上的模型排队一个一个答，忙的时候要 1 到 2 分钟</span>}
        </div>
      )}

      {/* Modals */}
      <Modal 
        isOpen={showOptWarning}
        title="升级卡片美感"
        desc="检测到您尚未进行 AI 排版优化。AI 可以自动提取重点、优化段落结构并美化链接。"
        icon={AlertTriangle}
        actions={
          <>
            <button onClick={() => handleOptimize()} className="w-full py-4 bg-indigo-600 text-white rounded-[1.25rem] font-black text-sm shadow-soft hover:bg-indigo-700 transition-all">一键 AI 排版</button>
            <button onClick={() => { setShowOptWarning(false); !avatarImage ? setShowAvatarWarning(true) : performDownload(); }} className="w-full py-3 text-slate-400 font-bold text-sm hover:text-slate-600">跳过，直接导出</button>
          </>
        }
      />

      <Modal 
        isOpen={showAvatarWarning}
        title="打造个人品牌"
        desc="尚未设置头像。添加头像可以显著增加卡片的辨识度和品牌感。"
        icon={User}
        actions={
          <>
            <button onClick={() => setShowAvatarWarning(false)} className="w-full py-4 bg-indigo-600 text-white rounded-[1.25rem] font-black text-sm shadow-soft hover:bg-indigo-700 transition-all">去上传头像</button>
            <button onClick={() => { setShowAvatarWarning(false); performDownload(); }} className="w-full py-3 text-slate-400 font-bold text-sm hover:text-slate-600">暂不添加，导出图片</button>
          </>
        }
      />

      {/* Lucky Feature Modal */}
      <Modal
        isOpen={showLuckyModal}
        title="AI 实时灵感实验室"
        icon={Dices}
        actions={
          <div className="flex gap-3">
             <button onClick={() => setShowLuckyModal(false)} className="flex-1 py-3 text-slate-400 font-bold text-sm hover:bg-slate-50 rounded-xl transition-colors">取消</button>
             <button 
                onClick={applyLuckyTheme} 
                disabled={!previewTheme}
                className={`flex-1 py-4 rounded-xl font-black text-sm shadow-soft transition-all ${previewTheme ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
             >
                确认应用设计方案
             </button>
          </div>
        }
      >
        <div className="w-full text-left space-y-6">
           <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">灵感源泉 (最新热点)</span>
                <span className="text-[9px] font-bold text-slate-300 italic">基于实时搜索：{new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}</span>
              </div>
              <button onClick={fetchTopics} disabled={isLoadingTopics} className="text-indigo-600 hover:text-indigo-700 transition-colors p-2 rounded-full hover:bg-indigo-50">
                <RefreshCw size={14} className={isLoadingTopics ? 'animate-spin' : ''} />
              </button>
           </div>
           
           <div className="flex flex-wrap gap-2">
              {isLoadingTopics ? (
                Array.from({length: 4}).map((_, i) => <div key={i} className="h-9 w-24 bg-slate-100 animate-pulse rounded-xl"></div>)
              ) : (
                luckyTopics.map(topic => (
                  <button
                    key={topic}
                    onClick={() => handleTopicSelect(topic)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${selectedTopic === topic ? 'bg-indigo-600 border-indigo-600 text-white scale-105 shadow-md shadow-indigo-100' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'}`}
                  >
                    {topic}
                  </button>
                ))
              )}
           </div>

           {previewTheme && (
             <div className="space-y-4 pt-2 border-t border-slate-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">配色不满意？</span>
                   <button 
                    onClick={handleRegenerateTheme}
                    disabled={isGeneratingTheme}
                    className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black hover:bg-slate-200 transition-all"
                   >
                     <Wand2 size={12} />
                     再次刷新配色
                   </button>
                </div>

                <div className="space-y-3">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">挂件选择 (Avatar & Title)</span>
                   <div className="flex gap-3">
                      {previewDecorations.map((dec, i) => (
                        <button 
                          key={i} 
                          onClick={() => setPreviewTheme({...previewTheme, avatarDecoration: dec})}
                          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all border-2 ${previewTheme.avatarDecoration === dec ? 'bg-indigo-50 border-indigo-500 scale-110 shadow-sm' : 'bg-white border-slate-100 hover:border-slate-300'}`}
                        >
                          {dec}
                        </button>
                      ))}
                   </div>
                </div>
             </div>
           )}

           <div className="space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">最终方案预览 (UI 模式)</span>
              <div className="w-full aspect-[16/10] rounded-2xl border border-slate-100 overflow-hidden relative shadow-inner bg-slate-50 flex items-center justify-center group">
                 {isGeneratingTheme ? (
                   <div className="flex flex-col items-center gap-3">
                      <Loader2 size={24} className="animate-spin text-indigo-400" />
                      <span className="text-xs font-bold text-slate-400 animate-pulse tracking-tight">AI 正在进行 UI 设计...</span>
                   </div>
                 ) : previewTheme ? (
                   <div className={`absolute inset-0 p-6 ${previewTheme.bgClass} animate-in fade-in zoom-in-95 duration-500 flex items-center justify-center`}>
                      <div className={`w-full max-w-[90%] p-6 rounded-2xl shadow-xl ${previewTheme.containerClass} ${previewTheme.fontFamily} border border-white/10`}>
                         <div className={`flex items-center gap-2 mb-4 ${previewTheme.titleClass}`}>
                            {previewTheme.avatarDecoration && <span className="text-lg">{previewTheme.avatarDecoration}</span>}
                            <div className={`h-3 w-1/2 rounded bg-current opacity-30`}></div>
                            {previewTheme.avatarDecoration && <span className="text-lg transform scale-x-[-1]">{previewTheme.avatarDecoration}</span>}
                         </div>
                         <div className="space-y-3">
                            <div className="flex items-center gap-2">
                               <div className="w-1.5 h-1.5 rounded-full bg-slate-400/30"></div>
                               <div className="h-2 w-full bg-slate-400/10 rounded"></div>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                               <div className="h-1.5 w-3/4 bg-slate-400/5 rounded"></div>
                            </div>
                            <div className="flex items-center gap-2">
                               <div className="w-1.5 h-1.5 rounded-full bg-slate-400/30"></div>
                               <div className="h-2 w-2/3 bg-slate-400/10 rounded"></div>
                            </div>
                         </div>
                         <div className="mt-6 pt-4 border-t border-slate-200/20 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                               <div className="relative w-6 h-6">
                                 <div className="w-full h-full rounded-full bg-slate-300/30 border border-current opacity-20"></div>
                                 <div className="absolute -top-1 -right-1 text-[10px]">{previewTheme.avatarDecoration}</div>
                               </div>
                               <div className="h-1.5 w-12 bg-slate-300/30 rounded"></div>
                            </div>
                            <div className="text-[9px] font-black opacity-30 tracking-widest">{previewTheme.name}</div>
                         </div>
                      </div>
                   </div>
                 ) : (
                   <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300">
                        <Palette size={24} strokeWidth={1.5} />
                      </div>
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest text-center px-10">请从上方灵感源泉中选择一个话题，AI 将为您定制专属 UI 设计</span>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </Modal>

      <style>{`
        .pattern-grid {
          background-color: #f8fafc;
          background-image: 
            linear-gradient(45deg, #f1f5f9 25%, transparent 25%),
            linear-gradient(-45deg, #f1f5f9 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #f1f5f9 75%),
            linear-gradient(-45deg, transparent 75%, #f1f5f9 75%);
          background-size: 20px 20px;
          background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        }
      `}</style>
    </div>
  );
};

export default App;
