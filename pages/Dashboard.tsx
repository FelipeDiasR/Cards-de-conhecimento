import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Deck, Attempt } from '../types';
import { getAllAttempts, listDecks, deleteDeck } from '../services/firebase';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

interface DashboardProps {
  onOpenSettings: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onOpenSettings }) => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [deckToDelete, setDeckToDelete] = useState<Deck | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loadingAttempts, setLoadingAttempts] = useState(true);
  const [loadingDecks, setLoadingDecks] = useState(true);

  useEffect(() => {
    refreshDecksList();
    loadAttempts();
  }, []);

  const loadAttempts = async () => {
    setLoadingAttempts(true);
    try {
      const data = await getAllAttempts();
      // Ordena por data (mais recente primeiro)
      data.sort((a, b) => b.completedAt - a.completedAt);
      setAttempts(data);
    } catch (error) {
      console.error('Erro ao carregar resultados do Firebase:', error);
      // Fallback para localStorage se Firebase falhar
      const savedAttempts = localStorage.getItem('knowledge_ia_results');
      if (savedAttempts) {
        try { setAttempts(JSON.parse(savedAttempts)); } catch (e) {}
      }
    } finally {
      setLoadingAttempts(false);
    }
  };

  const refreshDecksList = async () => {
    setLoadingDecks(true);
    try {
      const firebaseDecks = await listDecks();
      // Ordena por data de atualização (mais recente primeiro)
      firebaseDecks.sort((a: any, b: any) => (b.updatedAt || 0) - (a.updatedAt || 0));
      setDecks(firebaseDecks);
    } catch (error) {
      console.error('Erro ao carregar treinamentos do Firebase:', error);
      setDecks([]);
    } finally {
      setLoadingDecks(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const confirmDelete = async () => {
    if (!deckToDelete) return;
    try {
      await deleteDeck(deckToDelete.id);
      setDecks(prev => prev.filter(d => d.id !== deckToDelete.id));
      setDeckToDelete(null);
      showToast("Treinamento excluído!");
    } catch (error) {
      console.error('Erro ao excluir treinamento:', error);
      showToast("Erro ao excluir treinamento");
    }
  };

  const copyDeckLink = (deck: Deck) => {
    const url = `${window.location.origin}/training/${deck.id}`;
    console.log('📋 Link copiado:');
    console.log('  - Deck ID:', deck.id);
    console.log('  - Deck Name:', deck.name);
    console.log('  - URL:', url);
    console.log('  - Deck completo:', deck);
    navigator.clipboard.writeText(url);
    showToast("Link copiado!");
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#020617] text-slate-200' : 'bg-slate-50 text-slate-900'}`}>
      {toast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold border border-white/20 animate-pop">
          {toast}
        </div>
      )}

      <header className={`border-b sticky top-0 z-50 backdrop-blur-xl ${
        isDark ? 'border-white/5 bg-slate-900/80' : 'border-slate-900/10 bg-white/80'
      }`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <h1 className={`text-xl font-black tracking-tighter uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>Flashcards</h1>
          </div>
          <div className="flex gap-3">
            <ThemeToggle />
            <button 
              onClick={onOpenSettings} 
              className={`p-3 rounded-xl transition-all border ${
                isDark 
                  ? 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border-white/5'
                  : 'bg-slate-900/5 text-slate-600 hover:text-slate-900 hover:bg-slate-900/10 border-slate-900/10'
              }`}
              title="Configurações do Webhook"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </button>
            <button 
              onClick={() => navigate('/results')} 
              className={`px-4 py-2 text-xs font-black uppercase rounded-xl transition-all border ${
                isDark
                  ? 'bg-emerald-600/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-600 hover:text-white'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white'
              }`}
              title="Ver Resultados Detalhados"
            >
              📊 Resultados
            </button>
            <button 
              onClick={() => navigate('/editor')} 
              className={`px-6 py-2 text-xs font-black uppercase rounded-xl transition-all shadow-md ${
                isDark
                  ? 'bg-white text-black hover:bg-indigo-500 hover:text-white'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              Criar Treino
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        <div className="space-y-16">
          <section>
            <h2 className={`text-[10px] font-black uppercase tracking-[0.4em] mb-8 px-2 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Seus Treinamentos</h2>
            {loadingDecks ? (
              <div className="text-center py-20">
                <div className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4 ${isDark ? 'border-indigo-600' : 'border-indigo-500'}`}></div>
                <p className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Carregando treinamentos...</p>
              </div>
            ) : decks.length === 0 ? (
              <div className={`text-center py-20 rounded-3xl border border-dashed ${isDark ? 'bg-slate-950/20 border-white/5' : 'bg-white border-slate-200'}`}>
                <p className={`italic text-lg mb-4 ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Nenhum treinamento criado ainda</p>
                <button 
                  onClick={() => navigate('/editor')} 
                  className={`px-6 py-3 text-sm font-black uppercase rounded-xl transition-all shadow-md ${
                    isDark 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  Criar Primeiro Treino
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {decks.map(deck => (
                  <div key={deck.id} className={`rounded-[2.5rem] p-8 transition-all flex flex-col min-h-[300px] shadow-xl relative group ${
                    isDark 
                      ? 'glass-card hover:bg-slate-900' 
                      : 'bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-2xl'
                  }`}>
                    <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={(e) => { e.stopPropagation(); navigate(`/editor/${deck.id}`); }} 
                        className={`p-2 ${isDark ? 'text-slate-400 hover:text-indigo-400' : 'text-slate-500 hover:text-indigo-600'}`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setDeckToDelete(deck); }} 
                        className={`p-2 ${isDark ? 'text-slate-400 hover:text-red-500' : 'text-slate-500 hover:text-red-600'}`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  <div className="mb-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${
                      isDark 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/10'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    }`}>{deck.cards.length} Cards</span>
                    <p className={`text-[10px] font-bold uppercase mt-2 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>{deck.durationMinutes} min de treino</p>
                  </div>
                    <h3 className={`text-xl font-bold mb-6 line-clamp-2 leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{deck.name}</h3>
                    <div className="mt-auto flex gap-3">
                      <button 
                        onClick={() => copyDeckLink(deck)} 
                        className={`flex-1 py-3 font-black text-[9px] uppercase rounded-xl border transition-all ${
                          isDark 
                            ? 'bg-white/5 text-white border-white/5 hover:bg-white/10'
                            : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        Copiar Link
                      </button>
                      <button 
                        onClick={() => {
                          console.log('🚀 Abrindo deck:', deck.id, deck.name);
                          navigate(`/training/${deck.id}`);
                        }} 
                        className={`flex-1 py-3 font-black text-[9px] uppercase rounded-xl shadow-lg active:scale-95 ${
                          isDark 
                            ? 'bg-indigo-600 text-white'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        Abrir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={`rounded-[3rem] p-10 ${isDark ? 'glass-card' : 'bg-white border border-slate-200 shadow-lg'}`}>
            <div className="flex justify-between items-center mb-10 px-4">
              <div>
                <h2 className={`text-[10px] font-black uppercase tracking-[0.4em] mb-1 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Painel de Resultados Firebase</h2>
                <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Todos os alunos que finalizaram treinamentos</p>
              </div>
              {attempts.length > 0 && (
                <button 
                  onClick={() => navigate('/results')} 
                  className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl ${
                    isDark 
                      ? 'text-indigo-400 hover:text-indigo-300 bg-white/5'
                      : 'text-indigo-600 hover:text-indigo-700 bg-indigo-50'
                  }`}
                >
                  Ver Detalhes
                </button>
              )}
            </div>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
              {loadingAttempts ? (
                <div className="text-center py-20">
                  <div className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4 ${isDark ? 'border-indigo-600' : 'border-indigo-500'}`}></div>
                  <p className={`text-sm ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Carregando resultados...</p>
                </div>
              ) : attempts.length === 0 ? (
                <div className={`text-center py-20 rounded-3xl border border-dashed ${isDark ? 'bg-slate-950/20 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                  <p className={`italic text-sm ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Aguardando o primeiro aluno finalizar...</p>
                </div>
              ) : attempts.map(att => (
                <div key={att.id} className={`p-5 rounded-2xl border flex justify-between items-center group transition-all ${
                  isDark 
                    ? 'bg-slate-950/40 border-white/5 hover:border-indigo-500/20'
                    : 'bg-slate-50 border-slate-200 hover:border-indigo-300 hover:bg-white'
                }`}>
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${att.finalScore >= 0.7 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {(att.finalScore * 100).toFixed(0)}
                    </div>
                    <div>
                      <p className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>{att.studentName}</p>
                      <p className={`text-[9px] font-black uppercase tracking-widest ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{att.deckName}</p>
                      <span className={`text-[8px] uppercase font-bold ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>{new Date(att.completedAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-black ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{(att.finalScore * 100).toFixed(1)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {deckToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-pop">
          <div className={`p-10 rounded-[3rem] max-w-md w-full text-center border ${
            isDark 
              ? 'bg-slate-900 border-red-500/20'
              : 'bg-white border-red-300'
          }`}>
            <h3 className={`text-xl font-black mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Excluir treino?</h3>
            <p className={`text-sm mb-10 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Isso removerá <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{deckToDelete.name}</span> permanentemente.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={confirmDelete} 
                className="w-full py-4 bg-red-600 text-white font-black rounded-xl uppercase text-xs hover:bg-red-700 transition-all"
              >
                Sim, Excluir
              </button>
              <button 
                onClick={() => setDeckToDelete(null)} 
                className={`w-full font-bold uppercase text-[9px] tracking-widest py-2 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}
              >
                Manter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
