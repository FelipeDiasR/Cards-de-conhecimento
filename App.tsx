
import React, { useState, useEffect } from 'react';
import { initialDeck } from './data/initialData';
import { Deck, ViewMode, Attempt } from './types';
import FlashcardPlayer from './components/FlashcardPlayer';
import DeckManager from './components/DeckManager';

const App: React.FC = () => {
  const getParamsFromUrl = () => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return { id: '', duration: null };
    const [id, duration] = hash.split('|');
    return { id, duration: duration ? parseInt(duration) : null };
  };
  
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [decks, setDecks] = useState<Deck[]>([initialDeck]);
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [isStudentMode, setIsStudentMode] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const savedDecks = localStorage.getItem('ai_flashcards_decks');
    const savedAttempts = localStorage.getItem('ai_flashcards_results');
    
    let currentDecks = [initialDeck];
    if (savedDecks) {
      try {
        const parsed = JSON.parse(savedDecks);
        currentDecks = [initialDeck, ...parsed.filter((d: any) => d.id !== initialDeck.id)];
      } catch (e) {}
    }
    setDecks(currentDecks);
    if (savedAttempts) try { setAttempts(JSON.parse(savedAttempts)); } catch (e) {}

    const syncWithUrl = () => {
      const { id, duration } = getParamsFromUrl();
      if (id) {
        const baseDeck = currentDecks.find(d => d.id === id) || initialDeck;
        setActiveDeck({ ...baseDeck, durationMinutes: duration || baseDeck.durationMinutes });
        setIsStudentMode(true);
        setViewMode('play');
      } else {
        setIsStudentMode(false);
        setViewMode('list');
      }
    };

    syncWithUrl();
    window.addEventListener('hashchange', syncWithUrl);
    return () => window.removeEventListener('hashchange', syncWithUrl);
  }, []);

  const saveDecksToStorage = (newDecks: Deck[]) => {
    setDecks(newDecks);
    localStorage.setItem('ai_flashcards_decks', JSON.stringify(newDecks));
  };

  const handleShare = (e: React.MouseEvent, deck: Deck) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}#${deck.id}|${deck.durationMinutes}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    });
  };

  const exitToAdmin = () => {
    window.location.hash = '';
    setIsStudentMode(false);
    setViewMode('list');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
      {showToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-black text-xs uppercase tracking-widest border border-white/10 animate-in slide-in-from-bottom-4">
          Link de Treino Copiado!
        </div>
      )}

      <header className="px-6 py-5 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => !isStudentMode && setViewMode('list')}>
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          </div>
          <h1 className="text-xl font-black text-white uppercase tracking-tighter">KNOWLEDGE IA</h1>
        </div>

        {!isStudentMode && (
          <div className="flex items-center gap-4">
             <button onClick={() => setViewMode('results')} className="px-5 py-2.5 font-black text-[11px] uppercase tracking-widest text-slate-400 border border-slate-800 rounded-xl hover:text-white transition-all">Resultados</button>
             <button onClick={() => setViewMode('admin')} className="px-6 py-2.5 bg-indigo-600 text-white font-black text-[11px] uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">Novo Treino</button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {viewMode === 'list' && (
          <div className="max-w-7xl mx-auto px-6 py-12">
            <h2 className="text-5xl font-black text-white mb-16 tracking-tight">Treinamentos Ativos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {decks.map(deck => (
                <div key={deck.id} className="group bg-slate-900 border border-slate-800 rounded-[3rem] p-10 hover:border-indigo-500 transition-all flex flex-col h-[26rem] shadow-2xl">
                  <div className="flex justify-between items-start mb-auto">
                    <span className="bg-indigo-500/10 text-indigo-400 px-5 py-2 rounded-full text-[11px] font-black uppercase border border-indigo-500/20">{deck.durationMinutes} MIN</span>
                    <button onClick={(e) => handleShare(e, deck)} className="p-5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 shadow-xl active:scale-90 transition-all">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 9.368a3 3 0 100-2.684 3 3 0 000 2.684z"></path></svg>
                    </button>
                  </div>
                  <h3 className="text-3xl font-black text-white group-hover:text-indigo-400 transition-colors mb-8 line-clamp-3">{deck.name}</h3>
                  <button onClick={() => window.location.hash = `${deck.id}|${deck.durationMinutes}`} className="text-indigo-500 font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:gap-5 transition-all">
                    Visualizar Experiência
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'play' && activeDeck && (
          <FlashcardPlayer deck={activeDeck} onFinish={(att) => { const n = [att, ...attempts]; setAttempts(n); localStorage.setItem('ai_flashcards_results', JSON.stringify(n)); }} onBack={exitToAdmin} isStudentMode={isStudentMode} />
        )}

        {viewMode === 'admin' && (
          <DeckManager onAddDeck={(d) => { saveDecksToStorage([...decks, d]); setViewMode('list'); }} onBack={() => setViewMode('list')} />
        )}

        {viewMode === 'results' && (
          <div className="max-w-7xl mx-auto px-6 py-12">
            <h2 className="text-5xl font-black text-white mb-12">Resultados Recebidos</h2>
            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] overflow-hidden shadow-2xl">
              <table className="w-full text-left">
                <thead className="bg-slate-800/40 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-12 py-8">Estudante</th>
                    <th className="px-12 py-8">Pontuação</th>
                    <th className="px-12 py-8 text-right">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {attempts.map(att => (
                    <tr key={att.id} className="hover:bg-indigo-500/5 transition-colors">
                      <td className="px-12 py-10">
                        <p className="text-white font-black text-xl">{att.studentName}</p>
                        <p className="text-indigo-400 text-sm">{att.studentPhone}</p>
                      </td>
                      <td className="px-12 py-10">
                        <span className={`text-4xl font-black ${att.finalScore >= 0.7 ? 'text-green-400' : 'text-orange-400'}`}>{(att.finalScore * 100).toFixed(0)}%</span>
                      </td>
                      <td className="px-12 py-10 text-right text-slate-500 font-bold">{new Date(att.completedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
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
