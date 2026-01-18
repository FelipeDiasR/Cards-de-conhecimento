
import React, { useState, useEffect } from 'react';
import { initialDeck } from './data/initialData';
import { Deck, ViewMode, Attempt } from './types';
import FlashcardPlayer from './components/FlashcardPlayer';
import DeckManager from './components/DeckManager';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [decks, setDecks] = useState<Deck[]>([initialDeck]);
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const savedDecks = localStorage.getItem('knowledge_ia_decks');
    const savedAttempts = localStorage.getItem('knowledge_ia_results');
    
    if (savedDecks) {
      try {
        const parsed = JSON.parse(savedDecks);
        setDecks([initialDeck, ...parsed.filter((d: any) => d.id !== initialDeck.id)]);
      } catch (e) {}
    }
    if (savedAttempts) {
      try { setAttempts(JSON.parse(savedAttempts)); } catch (e) {}
    }

    const handleRoute = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && hash.includes('|')) {
        const [id, duration] = hash.split('|');
        const localDecksStr = localStorage.getItem('knowledge_ia_decks');
        const localDecks = localDecksStr ? JSON.parse(localDecksStr) : [];
        const allDecks = [initialDeck, ...localDecks];
        const deckToPlay = allDecks.find(d => d.id === id);
        
        if (deckToPlay) {
          const finalDuration = parseInt(duration) || deckToPlay.durationMinutes;
          setActiveDeck({ ...deckToPlay, durationMinutes: finalDuration });
          setViewMode('training');
        }
      } else {
        setViewMode('dashboard');
        setActiveDeck(null);
      }
    };

    handleRoute();
    window.addEventListener('hashchange', handleRoute);
    return () => window.removeEventListener('hashchange', handleRoute);
  }, []);

  const showToastMessage = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleShare = (deck: Deck) => {
    const baseUrl = window.location.href.split('#')[0];
    const url = `${baseUrl}#${deck.id}|${deck.durationMinutes}`;
    navigator.clipboard.writeText(url);
    showToastMessage("Link de treinamento copiado!");
  };

  const handleSaveDeck = (deck: Deck) => {
    const currentSavedStr = localStorage.getItem('knowledge_ia_decks');
    let currentSaved = currentSavedStr ? JSON.parse(currentSavedStr) : [];
    
    const index = currentSaved.findIndex((d: Deck) => d.id === deck.id);
    if (index >= 0) {
      currentSaved[index] = deck;
    } else {
      currentSaved.push(deck);
    }

    localStorage.setItem('knowledge_ia_decks', JSON.stringify(currentSaved));
    setDecks([initialDeck, ...currentSaved]);
    setViewMode('dashboard');
    setEditingDeck(null);
    showToastMessage("Treinamento salvo com sucesso!");
  };

  const saveAttempt = (attempt: Attempt) => {
    const newAttempts = [attempt, ...attempts];
    setAttempts(newAttempts);
    localStorage.setItem('knowledge_ia_results', JSON.stringify(newAttempts));
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-indigo-500/30">
      {toast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold animate-in slide-in-from-top-4 border border-white/20">
          {toast}
        </div>
      )}

      <header className="border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => window.location.hash = ''}>
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <h1 className="text-lg font-black tracking-tighter text-white uppercase">Cards de Conhecimento <span className="text-indigo-400">IA</span></h1>
          </div>

          {viewMode === 'dashboard' && (
            <div className="flex gap-3">
              <button onClick={() => setViewMode('results')} className="px-5 py-2 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Relatórios</button>
              <button onClick={() => { setEditingDeck(null); setViewMode('editor'); }} className="px-6 py-2 bg-white text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-indigo-400 hover:text-white transition-all">Novo Treinamento</button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        {viewMode === 'dashboard' && (
          <div className="space-y-12">
            <div>
              <h2 className="text-4xl font-black text-white mb-2">Meus Treinamentos</h2>
              <p className="text-slate-500 font-medium">Gerencie e compartilhe conteúdos específicos com seus alunos.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {decks.map(deck => (
                <div key={deck.id} className="group relative bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-8 hover:bg-slate-900 transition-all hover:border-indigo-500/50 shadow-xl flex flex-col min-h-[320px]">
                  <div className="flex justify-between items-start mb-8">
                    <span className="bg-indigo-500/10 text-indigo-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase border border-indigo-500/20">{deck.cards.length} Cards</span>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingDeck(deck); setViewMode('editor'); }} className="p-3 bg-white/5 text-slate-400 rounded-xl hover:bg-white/10 hover:text-white transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                      </button>
                      <button onClick={() => handleShare(deck)} className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 9.368a3 3 0 100-2.684 3 3 0 000 2.684z"></path></svg>
                      </button>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-6 group-hover:text-indigo-400 transition-colors leading-tight line-clamp-3">{deck.name}</h3>
                  <div className="mt-auto space-y-3">
                    <p className="text-[10px] font-black text-slate-500 uppercase">Configuração: <span className="text-indigo-400">{deck.durationMinutes} min</span></p>
                    <button onClick={() => window.location.hash = `${deck.id}|${deck.durationMinutes}`} className="w-full py-3 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-indigo-500 transition-all shadow-lg active:scale-95">Testar Agora</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'training' && activeDeck && (
          <FlashcardPlayer deck={activeDeck} onFinish={saveAttempt} onBack={() => window.location.hash = ''} />
        )}

        {viewMode === 'editor' && (
          <DeckManager 
            initialDeck={editingDeck || undefined}
            onAddDeck={handleSaveDeck} 
            onBack={() => { setEditingDeck(null); setViewMode('dashboard'); }} 
          />
        )}

        {viewMode === 'results' && (
          <div className="space-y-12">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-4xl font-black text-white mb-2">Relatório de Desempenho</h2>
                <p className="text-slate-500 font-medium">Acompanhe como seus alunos estão se saindo.</p>
              </div>
              <button onClick={() => setViewMode('dashboard')} className="px-6 py-2 bg-white/5 text-white text-xs font-black uppercase tracking-widest rounded-xl">Voltar</button>
            </div>

            <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-10 py-6">Aluno</th>
                    <th className="px-10 py-6">Treinamento</th>
                    <th className="px-10 py-6">Aproveitamento</th>
                    <th className="px-10 py-6 text-right">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {attempts.length === 0 ? (
                    <tr><td colSpan={4} className="px-10 py-20 text-center text-slate-500 font-medium italic">Nenhum resultado registrado ainda.</td></tr>
                  ) : (
                    attempts.map(att => (
                      <tr key={att.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-10 py-8">
                          <p className="text-white font-bold text-lg">{att.studentName}</p>
                          <p className="text-slate-500 text-sm font-medium">{att.studentPhone}</p>
                        </td>
                        <td className="px-10 py-8 text-indigo-400 font-bold">{att.deckName}</td>
                        <td className="px-10 py-8">
                          <span className={`text-2xl font-black ${att.finalScore >= 0.7 ? 'text-emerald-400' : 'text-orange-400'}`}>
                            {(att.finalScore * 100).toFixed(0)}%
                          </span>
                        </td>
                        <td className="px-10 py-8 text-right text-slate-500 text-sm font-medium">
                          {new Date(att.completedAt).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
