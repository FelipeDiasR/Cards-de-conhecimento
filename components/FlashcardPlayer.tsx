
import React, { useState, useEffect, useRef } from 'react';
import { Flashcard, Deck, Attempt } from '../types';
import { gradeAnswer } from '../services/gemini';

interface FlashcardPlayerProps {
  deck: Deck;
  onFinish: (attempt: Attempt) => void;
  onBack: () => void;
  isStudentMode?: boolean;
}

const FlashcardPlayer: React.FC<FlashcardPlayerProps> = ({ deck, onFinish, onBack, isStudentMode = false }) => {
  const [step, setStep] = useState<'register' | 'play' | 'finished'>('register');
  const [studentInfo, setStudentInfo] = useState({ name: '', phone: '' });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [userResponse, setUserResponse] = useState('');
  const [grades, setGrades] = useState<Record<number, number>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(deck.durationMinutes * 60);
  const [showExitDisclaimer, setShowExitDisclaimer] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setTimeLeft(deck.durationMinutes * 60);
  }, [deck.durationMinutes]);

  const startTraining = () => {
    if (!studentInfo.name || !studentInfo.phone) return;
    setStep('play');
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          finishTraining();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const finishTraining = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const totalGrades = Object.values(grades).reduce((a, b) => a + b, 0);
    const finalScore = deck.cards.length > 0 ? totalGrades / deck.cards.length : 0;

    const attempt: Attempt = {
      id: `att-${Date.now()}`,
      deckId: deck.id,
      studentName: studentInfo.name,
      studentPhone: studentInfo.phone,
      finalScore: finalScore,
      completedAt: Date.now(),
      totalCards: deck.cards.length,
      answeredCards: Object.keys(grades).length
    };

    onFinish(attempt);
    setStep('finished');
  };

  const currentCard = deck.cards[currentIndex];
  const progress = deck.cards.length > 0 ? ((currentIndex + 1) / deck.cards.length) * 100 : 0;

  const handleGrade = async () => {
    if (!userResponse.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await gradeAnswer(currentCard.question, currentCard.answer, userResponse);
      setGrades(prev => ({ ...prev, [currentIndex]: result.score }));
      setFeedback(result.feedback);
    } catch (e) {
      setGrades(prev => ({ ...prev, [currentIndex]: 0 }));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < deck.cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      setUserResponse('');
      setFeedback(null);
    } else {
      finishTraining();
    }
  };

  if (step === 'register') {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-950 relative min-h-[80vh]">
        <button onClick={onBack} className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-white transition-colors font-black text-[10px] uppercase tracking-widest bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-800">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Sair da Visualização
        </button>
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl">
          <h2 className="text-3xl font-black text-white text-center mb-10">Acesso ao Treino</h2>
          <div className="space-y-5">
            <input type="text" placeholder="Seu Nome" value={studentInfo.name} onChange={e => setStudentInfo(p => ({...p, name: e.target.value}))} className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-white outline-none focus:ring-2 focus:ring-indigo-500"/>
            <input type="tel" placeholder="Seu WhatsApp" value={studentInfo.phone} onChange={e => setStudentInfo(p => ({...p, phone: e.target.value}))} className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-white outline-none focus:ring-2 focus:ring-indigo-500"/>
            <div className="p-5 bg-indigo-500/5 rounded-2xl text-xs text-indigo-300 font-bold border border-indigo-500/10">
              DURAÇÃO MÁXIMA: {deck.durationMinutes} MINUTOS
            </div>
            <button disabled={!studentInfo.name || !studentInfo.phone} onClick={startTraining} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 text-white font-black rounded-2xl transition-all shadow-xl">Começar Treinamento</button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'finished') {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-950 min-h-[80vh]">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[3rem] p-12 text-center shadow-2xl">
          <h2 className="text-4xl font-black text-white mb-8">Treino Finalizado!</h2>
          <div className="bg-slate-950 p-10 rounded-[2.5rem] border border-slate-800 mb-10">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Sua Nota Final</p>
            <h3 className="text-7xl font-black text-white">
              {((Object.values(grades).reduce((a, b) => a + b, 0) / (deck.cards.length || 1)) * 100).toFixed(0)}%
            </h3>
          </div>
          <button onClick={onBack} className="px-10 py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-500 shadow-xl">Voltar ao Painel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen w-full max-w-6xl mx-auto px-4 py-8 relative">
      <button onClick={() => setShowExitDisclaimer(true)} className="fixed top-8 left-8 z-[70] text-slate-600 hover:text-white transition-colors font-black text-[10px] uppercase tracking-widest bg-slate-900/30 px-4 py-2 rounded-xl border border-white/5">
        Sair do Treino
      </button>

      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 border border-slate-800 px-8 py-4 rounded-[2rem] shadow-2xl">
        <span className="font-mono text-3xl font-black text-white tabular-nums">
          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </span>
      </div>

      <div className="fixed top-0 left-0 w-full h-2 bg-slate-900 z-[100]">
        <div className="h-full bg-indigo-500 transition-all duration-700" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex-1 flex flex-col items-center max-w-4xl mx-auto w-full mt-24">
         <div className="w-full bg-slate-900 border border-slate-800 rounded-[3.5rem] p-14 shadow-2xl min-h-[500px] flex flex-col">
            <div className="flex-1 flex flex-col gap-10">
               <h3 className="text-3xl md:text-4xl font-black text-white leading-tight">{currentCard.question}</h3>
               <textarea value={userResponse} onChange={e => setUserResponse(e.target.value)} disabled={grades[currentIndex] !== undefined} placeholder="Digite sua resposta técnica aqui..." className="w-full h-48 bg-slate-950 border border-slate-800 rounded-[2rem] p-8 text-white text-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"/>
               
               {grades[currentIndex] === undefined ? (
                 <button onClick={handleGrade} disabled={isAnalyzing || !userResponse.trim()} className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl shadow-xl transition-all disabled:opacity-20">
                   {isAnalyzing ? "Analisando..." : "Confirmar Resposta"}
                 </button>
               ) : (
                 <div className="bg-slate-950 p-8 rounded-[2rem] border border-indigo-500/10 flex items-center gap-8 animate-in fade-in slide-in-from-bottom-2">
                    <div className="text-5xl font-black text-indigo-400">{grades[currentIndex]}%</div>
                    <div className="flex-1">
                      <p className="text-indigo-300 italic mb-4">"{feedback}"</p>
                      <div className="flex gap-4">
                        <button onClick={() => setIsFlipped(true)} className="text-[10px] font-black uppercase tracking-widest bg-white/5 px-6 py-2 rounded-xl border border-white/10 text-white">Ver Gabarito</button>
                        <button onClick={nextQuestion} className="px-8 py-2 bg-green-600 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-lg">Continuar</button>
                      </div>
                    </div>
                 </div>
               )}
            </div>
         </div>
      </div>

      {isFlipped && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md">
           <div className="w-full max-w-2xl bg-slate-900 border border-indigo-500/20 rounded-[3rem] p-14 shadow-2xl">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6 block">Resposta Correta</span>
              <p className="text-2xl font-bold text-white leading-relaxed mb-12">{currentCard.answer}</p>
              <button onClick={() => setIsFlipped(false)} className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl">Fechar e Voltar</button>
           </div>
        </div>
      )}

      {showExitDisclaimer && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-xl">
          <div className="w-full max-w-md bg-slate-900 border border-orange-500/40 rounded-[3rem] p-12 text-center shadow-2xl">
            <h3 className="text-3xl font-black text-white mb-6">Sair agora?</h3>
            <p className="text-slate-400 font-medium mb-10">Seu progresso não será salvo até que você finalize o exercício.</p>
            <div className="flex flex-col gap-4">
              <button onClick={onBack} className="w-full py-5 bg-orange-600 text-white font-black rounded-2xl shadow-xl">Sair do Treino</button>
              <button onClick={() => setShowExitDisclaimer(false)} className="w-full py-4 text-slate-300 font-bold">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlashcardPlayer;
