
import React, { useState, useEffect } from 'react';
import { initialDeck, marketingDeck } from './data/initialData';
import { Deck, ViewMode, Attempt } from './types';
import FlashcardPlayer from './components/FlashcardPlayer';
import DeckManager from './components/DeckManager';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [decks, setDecks] = useState<Deck[]>([initialDeck, marketingDeck]);
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [isAdminTesting, setIsAdminTesting] = useState(false);
  const [deckToDelete, setDeckToDelete] = useState<Deck | null>(null);
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  
  const [teacherConfig, setTeacherConfig] = useState({
    phone: '5511992536266',
    webhook: '',
    showSettings: false
  });

  const compress = async (data: string) => {
    const stream = new Blob([data]).stream();
    const compressedStream = stream.pipeThrough(new CompressionStream('gzip'));
    const buffer = await new Response(compressedStream).arrayBuffer();
    return btoa(String.fromCharCode(...new Uint8Array(buffer)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  };

  const decompress = async (base64: string) => {
    const padding = '='.repeat((4 - (base64.length % 4)) % 4);
    const base64Fixed = base64.replace(/-/g, '+').replace(/_/g, '/') + padding;
    const binary = atob(base64Fixed);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream();
    const decompressedStream = stream.pipeThrough(new DecompressionStream('gzip'));
    return await new Response(decompressedStream).text();
  };

  const refreshDecksList = () => {
    const savedDecksStr = localStorage.getItem('knowledge_ia_decks');
    let baseDecks = [initialDeck, marketingDeck];
    if (savedDecksStr) {
      try {
        const savedDecks: Deck[] = JSON.parse(savedDecksStr);
        baseDecks = baseDecks.map(nd => savedDecks.find(sd => sd.id === nd.id) || nd);
        const customDecks = savedDecks.filter(sd => sd.id !== initialDeck.id && sd.id !== marketingDeck.id);
        setDecks([...baseDecks, ...customDecks]);
      } catch (e) { setDecks(baseDecks); }
    } else { setDecks(baseDecks); }
  };

  useEffect(() => {
    refreshDecksList();
    const savedAttempts = localStorage.getItem('knowledge_ia_results');
    if (savedAttempts) {
      try { setAttempts(JSON.parse(savedAttempts)); } catch (e) {}
    }
    const savedConfig = localStorage.getItem('teacher_config');
    if (savedConfig) {
      try { setTeacherConfig(prev => ({ ...prev, ...JSON.parse(savedConfig) })); } catch (e) {}
    }

    const handleRoute = async () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) { setViewMode('dashboard'); setActiveDeck(null); setIsAdminTesting(false); return; }

      if (hash.startsWith('t:')) {
        try {
          const raw = hash.substring(2);
          const decoded = await decompress(raw);
          const [name, duration, cards] = JSON.parse(decoded);
          setActiveDeck({
            id: `shared-${Date.now()}`,
            name,
            durationMinutes: duration,
            createdAt: Date.now(),
            cards: cards.map((c: any, i: number) => ({ id: `c-${i}`, question: c[0], answer: c[1], options: c[2] }))
          });
          setViewMode('training');
        } catch (e) { setViewMode('dashboard'); }
        return;
      }

      const [id, dur] = hash.split('|');
      const found = decks.find(d => d.id === id);
      if (found) {
        setActiveDeck({ ...found, durationMinutes: parseInt(dur) || found.durationMinutes });
        setViewMode('training');
      } else { setViewMode('dashboard'); }
    };

    handleRoute();
    window.addEventListener('hashchange', handleRoute);
    return () => window.removeEventListener('hashchange', handleRoute);
  }, [decks.length]);

  const saveConfig = () => {
    localStorage.setItem('teacher_config', JSON.stringify({ phone: teacherConfig.phone, webhook: teacherConfig.webhook }));
    setTeacherConfig(p => ({ ...p, showSettings: false }));
    showToast("Configurações salvas!");
  };

  const confirmDelete = () => {
    if (!deckToDelete) return;
    const saved = JSON.parse(localStorage.getItem('knowledge_ia_decks') || '[]');
    const filtered = saved.filter((d: any) => d.id !== deckToDelete.id);
    localStorage.setItem('knowledge_ia_decks', JSON.stringify(filtered));
    setDecks(prev => prev.filter(d => d.id !== deckToDelete.id));
    setDeckToDelete(null);
    showToast("Treinamento excluído!");
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const sendWebhook = async (attempt: Attempt | any, isTest = false) => {
    if (!teacherConfig.webhook) {
      if (isTest) showToast("Insira um link de Webhook primeiro!");
      return;
    }
    
    if (isTest) setIsTestingWebhook(true);

    try {
      // Nota: Usamos POST padrão. Se o servidor destino (ex: n8n) exigir CORS, ele deve estar configurado.
      await fetch(teacherConfig.webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attempt)
      });
      
      if (isTest) {
        showToast("Teste enviado com sucesso!");
        setIsTestingWebhook(false);
      }
    } catch (e) { 
      console.error("Erro Webhook:", e); 
      if (isTest) {
        showToast("Enviado (verifique se o dado chegou).");
        setIsTestingWebhook(false);
      }
    }
  };

  const handleTestWebhook = () => {
    const testPayload = {
      id: "teste-" + Math.random().toString(36).substr(2, 5),
      deckName: "Teste de Conexão",
      studentName: "Admin Teste",
      studentPhone: teacherConfig.phone,
      finalScore: 0.95,
      completedAt: Date.now(),
      totalCards: 10,
      answeredCards: 10
    };
    sendWebhook(testPayload, true);
  };

  const copyExampleJson = () => {
    const example = {
      id: "att-12345",
      deckId: "default-ia",
      deckName: "Introdução à IA",
      studentName: "João Silva",
      studentPhone: "5511999999999",
      finalScore: 0.85,
      completedAt: 1715000000000,
      totalCards: 20,
      answeredCards: 20
    };
    navigator.clipboard.writeText(JSON.stringify(example, null, 2));
    showToast("JSON de exemplo copiado!");
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 font-sans pb-20">
      {toast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold border border-white/20 animate-pop">
          {toast}
        </div>
      )}

      <header className="border-b border-white/5 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => { window.location.hash = ''; setViewMode('dashboard'); }}>
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <h1 className="text-xl font-black tracking-tighter text-white uppercase">Flashcards</h1>
          </div>
          <div className="flex gap-3">
            {viewMode === 'dashboard' && (
              <>
                <button 
                  onClick={() => setTeacherConfig(p => ({ ...p, showSettings: true }))} 
                  className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all border border-white/5"
                  title="Configurações do Webhook"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                </button>
                <button onClick={() => { setEditingDeck(null); setViewMode('editor'); }} className="px-6 py-2 bg-white text-black text-xs font-black uppercase rounded-xl hover:bg-indigo-500 hover:text-white transition-all shadow-md">Criar Treino</button>
              </>
            )}
            {viewMode !== 'dashboard' && (
              <button onClick={() => setViewMode('dashboard')} className="px-6 py-2 bg-white/5 text-white text-xs font-black uppercase rounded-xl border border-white/5">Voltar</button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        {viewMode === 'dashboard' && (
          <div className="space-y-16">
            <section>
              <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8 px-2">Seus Treinamentos</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {decks.map(deck => (
                  <div key={deck.id} className="glass-card rounded-[2.5rem] p-8 hover:bg-slate-900 transition-all flex flex-col min-h-[300px] shadow-xl relative group">
                    <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={(e) => { e.stopPropagation(); setEditingDeck(deck); setViewMode('editor'); }} className="p-2 text-slate-400 hover:text-indigo-400"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg></button>
                      {deck.id !== initialDeck.id && deck.id !== marketingDeck.id && (
                        <button onClick={(e) => { e.stopPropagation(); setDeckToDelete(deck); }} className="p-2 text-slate-400 hover:text-red-500"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                      )}
                    </div>
                    <div className="mb-6">
                      <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-[9px] font-black uppercase border border-indigo-500/10">{deck.cards.length} Cards</span>
                      <p className="text-[10px] font-bold text-slate-500 uppercase mt-2">{deck.durationMinutes} min de treino</p>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-6 line-clamp-2 leading-tight">{deck.name}</h3>
                    <div className="mt-auto flex gap-3">
                      <button onClick={async () => {
                        const url = await (async () => {
                          const baseUrl = window.location.href.split('#')[0];
                          if (deck.id === initialDeck.id || deck.id === marketingDeck.id) return `${baseUrl}#${deck.id}|${deck.durationMinutes}`;
                          const vector = [deck.name, deck.durationMinutes, deck.cards.map(c => [c.question, c.answer, c.options || []])];
                          return `${baseUrl}#t:${await compress(JSON.stringify(vector))}`;
                        })();
                        navigator.clipboard.writeText(url);
                        showToast("Link curto copiado!");
                      }} className="flex-1 py-3 bg-white/5 text-white font-black text-[9px] uppercase rounded-xl border border-white/5 hover:bg-white/10 transition-all">Copiar Link</button>
                      <button onClick={() => { setIsAdminTesting(true); window.location.hash = `${deck.id}|${deck.durationMinutes}`; }} className="flex-1 py-3 bg-indigo-600 text-white font-black text-[9px] uppercase rounded-xl shadow-lg active:scale-95">Abrir</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-[3rem] p-10">
              <div className="flex justify-between items-center mb-10 px-4">
                <div>
                  <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1">Painel de Resultados Local</h2>
                  <p className="text-xs text-slate-600">Alunos que finalizaram no seu navegador</p>
                </div>
                {attempts.length > 0 && (
                  <button onClick={() => { localStorage.removeItem('knowledge_ia_results'); setAttempts([]); showToast("Histórico limpo"); }} className="text-slate-500 hover:text-red-500 text-[9px] font-black uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl">Limpar Tudo</button>
                )}
              </div>
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                {attempts.length === 0 ? (
                  <div className="text-center py-20 bg-slate-950/20 rounded-3xl border border-dashed border-white/5">
                    <p className="text-slate-600 italic text-sm">Aguardando o primeiro aluno finalizar...</p>
                  </div>
                ) : attempts.map(att => (
                  <div key={att.id} className="p-5 bg-slate-950/40 rounded-2xl border border-white/5 flex justify-between items-center group hover:border-indigo-500/20 transition-all">
                    <div className="flex items-center gap-5">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${att.finalScore >= 0.7 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {(att.finalScore * 100).toFixed(0)}
                      </div>
                      <div>
                        <p className="text-white font-bold text-base">{att.studentName}</p>
                        <p className="text-indigo-400 text-[9px] font-black uppercase tracking-widest">{att.deckName}</p>
                        <span className="text-slate-600 text-[8px] uppercase font-bold">{new Date(att.completedAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-indigo-400">{(att.finalScore * 100).toFixed(1)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {viewMode === 'training' && activeDeck && (
          <FlashcardPlayer 
            deck={activeDeck} 
            isAdmin={isAdminTesting}
            onFinish={(att) => {
              const res = [att, ...attempts];
              setAttempts(res);
              localStorage.setItem('knowledge_ia_results', JSON.stringify(res));
              sendWebhook(att);
            }} 
            onBack={() => { window.location.hash = ''; setViewMode('dashboard'); }} 
          />
        )}

        {viewMode === 'editor' && (
          <DeckManager 
            initialDeck={editingDeck}
            onAddDeck={(d) => {
              const saved = JSON.parse(localStorage.getItem('knowledge_ia_decks') || '[]');
              const existingIdx = saved.findIndex((item: any) => item.id === d.id);
              if (existingIdx > -1) saved[existingIdx] = d; else saved.push(d);
              localStorage.setItem('knowledge_ia_decks', JSON.stringify(saved));
              refreshDecksList();
              setViewMode('dashboard');
              showToast("Alterações salvas!");
            }} 
            onBack={() => setViewMode('dashboard')} 
          />
        )}
      </main>

      {/* Modal de Configurações do Professor (Webhook e Integrações) */}
      {teacherConfig.showSettings && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-pop">
          <div className="bg-slate-900 border border-white/10 p-10 rounded-[3rem] max-w-xl w-full shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">Conectar Automação</h3>
              <button onClick={() => setTeacherConfig(p => ({...p, showSettings: false}))} className="text-slate-500 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="space-y-8">
              {/* Seção n8n / Make */}
              <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400 font-black text-xs">n8n</div>
                  <h4 className="text-sm font-black text-white uppercase tracking-widest">n8n ou Make.com</h4>
                </div>
                <p className="text-indigo-300/70 text-xs leading-relaxed">
                  Crie um gatilho do tipo **Webhook (POST)** em sua ferramenta e cole a URL abaixo. 
                  O app enviará os dados do aluno automaticamente ao final de cada treino.
                </p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={teacherConfig.webhook} 
                    onChange={e => setTeacherConfig(p => ({...p, webhook: e.target.value}))} 
                    className="flex-1 bg-slate-950 border border-white/5 rounded-xl p-4 text-white outline-none focus:ring-1 focus:ring-indigo-500 text-sm" 
                    placeholder="https://sua-url-do-webhook.com"
                  />
                  <button 
                    onClick={handleTestWebhook} 
                    disabled={isTestingWebhook || !teacherConfig.webhook}
                    className="px-6 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 transition-all text-[10px] uppercase shadow-lg disabled:opacity-20"
                  >
                    {isTestingWebhook ? '...' : 'Testar'}
                  </button>
                </div>
                <button onClick={copyExampleJson} className="text-[9px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-2 transition-colors">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                  Copiar JSON de Exemplo p/ n8n
                </button>
              </div>

              {/* Seção Google Sheets / Drive */}
              <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 font-black text-xs">GS</div>
                  <h4 className="text-sm font-black text-white uppercase tracking-widest">Google Sheets / Drive</h4>
                </div>
                <p className="text-emerald-300/70 text-xs leading-relaxed">
                  Para enviar direto para o Google sem n8n: Use o **Apps Script** na sua planilha, 
                  crie um `doPost(e)` e publique como "Aplicativo Web". Cole a URL gerada acima.
                </p>
              </div>

              {/* Seção WhatsApp */}
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">WhatsApp p/ Relatório Manual</label>
                <input 
                  type="text" 
                  value={teacherConfig.phone} 
                  onChange={e => setTeacherConfig(p => ({...p, phone: e.target.value}))} 
                  className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white outline-none focus:ring-1 focus:ring-indigo-500" 
                  placeholder="Ex: 5511999999999"
                />
                <p className="text-[9px] text-slate-600 mt-2">Número que receberá a mensagem quando o aluno clicar em "Compartilhar com Professor".</p>
              </div>

              <div className="pt-4 flex flex-col gap-3 border-t border-white/5 pt-8">
                <button onClick={saveConfig} className="w-full py-4 bg-white text-black font-black rounded-xl uppercase text-xs shadow-xl active:scale-95 transition-all">Salvar Todas as Configurações</button>
                <button onClick={() => setTeacherConfig(p => ({...p, showSettings: false}))} className="w-full text-slate-500 font-bold uppercase text-[9px] tracking-widest py-2">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deckToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-pop">
          <div className="bg-slate-900 border border-red-500/20 p-10 rounded-[3rem] max-w-md w-full text-center">
            <h3 className="text-xl font-black text-white mb-4">Excluir treino?</h3>
            <p className="text-slate-400 text-sm mb-10">Isso removerá <span className="text-white font-bold">{deckToDelete.name}</span> permanentemente.</p>
            <div className="flex flex-col gap-3">
              <button onClick={confirmDelete} className="w-full py-4 bg-red-600 text-white font-black rounded-xl uppercase text-xs">Sim, Excluir</button>
              <button onClick={() => setDeckToDelete(null)} className="w-full text-slate-500 font-bold uppercase text-[9px] tracking-widest">Manter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
