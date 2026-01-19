import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAllAttempts, getAttemptsByDeck } from '../services/firebase';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { deckId } = useParams();
  const { isDark } = useTheme();
  const [attempts, setAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAttempt, setSelectedAttempt] = useState<any | null>(null);

  useEffect(() => {
    loadAttempts();
  }, [deckId]);

  const loadAttempts = async () => {
    setLoading(true);
    try {
      const data = deckId 
        ? await getAttemptsByDeck(deckId)
        : await getAllAttempts();
      
      // Ordena por data (mais recente primeiro)
      data.sort((a, b) => b.completedAt - a.completedAt);
      setAttempts(data);
    } catch (error) {
      console.error('Erro ao carregar resultados:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#020617]' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4 ${isDark ? 'border-indigo-600' : 'border-indigo-500'}`}></div>
          <p className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Carregando resultados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#020617] text-slate-200' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`border-b sticky top-0 z-50 backdrop-blur-xl ${
        isDark ? 'border-white/5 bg-slate-900/80' : 'border-slate-900/10 bg-white/80'
      }`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
            </div>
            <h1 className={`text-xl font-black tracking-tighter uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>Resultados Detalhados</h1>
          </div>
          <div className="flex gap-3">
            <ThemeToggle />
            <button 
              onClick={() => navigate('/')} 
              className={`px-6 py-2 text-xs font-black uppercase rounded-xl border ${
                isDark 
                  ? 'bg-white/5 text-white border-white/5'
                  : 'bg-slate-100 text-slate-900 border-slate-200'
              }`}
            >
              Voltar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        {attempts.length === 0 ? (
          <div className={`text-center py-20 rounded-3xl border border-dashed ${isDark ? 'bg-slate-950/20 border-white/5' : 'bg-white border-slate-200'}`}>
            <p className={`italic text-lg ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Nenhum resultado encontrado ainda...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Lista de Tentativas */}
            <div className="space-y-4">
              <h2 className={`text-[10px] font-black uppercase tracking-[0.4em] mb-6 px-2 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                Total: {attempts.length} resultado{attempts.length !== 1 ? 's' : ''}
              </h2>
              {attempts.map(att => (
                <div 
                  key={att.id} 
                  onClick={() => setSelectedAttempt(att)}
                  className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                    selectedAttempt?.id === att.id 
                      ? isDark 
                        ? 'bg-indigo-500/10 border-indigo-500/30' 
                        : 'bg-indigo-50 border-indigo-300'
                      : isDark
                        ? 'bg-slate-950/40 border-white/5 hover:border-indigo-500/20'
                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{att.studentName}</p>
                      <p className={`text-[9px] font-black uppercase tracking-widest ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{att.deckName}</p>
                    </div>
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center font-black text-xl ${
                      att.finalScore >= 0.7 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {(att.finalScore * 100).toFixed(0)}
                    </div>
                  </div>
                  <div className={`flex items-center gap-4 text-[10px] font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                    <span>📱 {att.studentPhone}</span>
                    <span>📅 {new Date(att.completedAt).toLocaleDateString('pt-BR')}</span>
                    <span>⏰ {new Date(att.completedAt).toLocaleTimeString('pt-BR')}</span>
                  </div>
                  {att.answers && (
                    <div className={`mt-3 text-[9px] font-bold ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>
                      {att.answeredCards} de {att.totalCards} questões respondidas
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Detalhes da Tentativa Selecionada */}
            <div className="sticky top-24 h-fit">
              {selectedAttempt ? (
                <div className={`rounded-[2.5rem] p-8 space-y-6 ${isDark ? 'glass-card' : 'bg-white border border-slate-200 shadow-lg'}`}>
                  <div className={`text-center pb-6 border-b ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                    <h3 className={`text-2xl font-black mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{selectedAttempt.studentName}</h3>
                    <p className={`text-sm font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{selectedAttempt.deckName}</p>
                    <div className={`mt-4 inline-flex items-center justify-center w-24 h-24 rounded-2xl font-black text-3xl ${
                      selectedAttempt.finalScore >= 0.7 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {(selectedAttempt.finalScore * 100).toFixed(1)}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className={`font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Telefone:</span>
                      <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{selectedAttempt.studentPhone}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className={`font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Data:</span>
                      <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{new Date(selectedAttempt.completedAt).toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className={`font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Questões:</span>
                      <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{selectedAttempt.answeredCards} / {selectedAttempt.totalCards}</span>
                    </div>
                  </div>

                  {selectedAttempt.answers && selectedAttempt.answers.length > 0 && (
                    <div className={`pt-6 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                      <h4 className={`text-[10px] font-black uppercase tracking-[0.4em] mb-4 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Respostas Detalhadas</h4>
                      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                        {selectedAttempt.answers.map((answer: any, idx: number) => (
                          <div key={idx} className={`p-4 rounded-xl border ${
                            answer.score >= 50 
                              ? 'bg-emerald-500/5 border-emerald-500/20' 
                              : 'bg-rose-500/5 border-rose-500/20'
                          }`}>
                            <div className="flex items-start justify-between mb-2">
                              <p className={`font-bold text-sm flex-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{answer.question}</p>
                              <span className={`ml-2 px-2 py-1 rounded text-xs font-black ${
                                answer.score >= 50 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                              }`}>
                                {answer.score}
                              </span>
                            </div>
                            <div className="space-y-2 text-xs">
                              <div>
                                <span className={`font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Resposta do aluno: </span>
                                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{answer.userAnswer}</span>
                              </div>
                              <div>
                                <span className={`font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Resposta correta: </span>
                                <span className="text-emerald-400">{answer.correctAnswer}</span>
                              </div>
                              {answer.feedback && (
                                <div className={`pt-2 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                                  <span className={`font-bold ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Feedback: </span>
                                  <span className={`italic ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{answer.feedback}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`rounded-[2.5rem] p-12 text-center ${isDark ? 'glass-card' : 'bg-white border border-slate-200 shadow-lg'}`}>
                  <svg className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                  </svg>
                  <p className={`italic ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Selecione um resultado para ver os detalhes</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ResultsPage;
