
import React, { useState, useEffect, useRef } from 'react';
import { Flashcard, Deck, Attempt } from '../types';
import { gradeStudentAnswer, explainConcept } from '../services/gemini';

interface FlashcardPlayerProps {
  deck: Deck;
  onFinish: (attempt: Attempt) => void;
  onBack: () => void;
}

const FlashcardPlayer: React.FC<FlashcardPlayerProps> = ({ deck, onFinish, onBack }) => {
  const [step, setStep] = useState<'intro' | 'play' | 'final'>('intro');
  const [student, setStudent] = useState({ name: '', phone: '' });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<Record<number, { score: number, feedback: string }>>({});
  const [timeLeft, setTimeLeft] = useState(deck.durationMinutes * 60);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentCard = deck.cards[currentIndex];

  useEffect(() => {
    if (step === 'play' && !timerRef.current) {
      // O tempo é herdado diretamente do deck definido pelo admin
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { 
            handleFinish(); 
            return 0; 
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [step]);

  const handleFinish = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const scores = Object.values(results).map(r => r.score);
    const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / (deck.cards.length * 100) : 0;
    
    setFinalScore(avg);

    onFinish({
      id: `att-${Date.now()}`,
      deckId: deck.id,
      deckName: deck.name,
      studentName: student.name,
      studentPhone: student.phone,
      finalScore: avg,
      completedAt: Date.now(),
      totalCards: deck.cards.length,
      answeredCards: scores.length
    });
    setStep('final');
  };

  const handleGrade = async () => {
    if (!userResponse.trim()) return;
    setIsAnalyzing(true);
    const res = await gradeStudentAnswer(currentCard.question, currentCard.answer, userResponse);
    setResults(prev => ({ ...prev, [currentIndex]: res }));
    setIsAnalyzing(false);
  };

  const handleAskExplanation = async () => {
    setIsExplaining(true);
    const text = await explainConcept(currentCard.question, currentCard.answer);
    setExplanation(text);
    setIsExplaining(false);
  };

  const shareWithTeacher = () => {
    const text = `*Relatório de Treinamento - Cards de Conhecimento IA*%0A%0A` +
                 `*Aluno:* ${student.name}%0A` +
                 `*Treino:* ${deck.name}%0A` +
                 `*Aproveitamento:* ${(finalScore * 100).toFixed(0)}%%0A` +
                 `*Cards Respondidos:* ${Object.keys(results).length}/${deck.cards.length}%0A%0A` +
                 `_Enviado via Plataforma de Treinamento IA_`;
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  if (step === 'intro') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-lg bg-slate-900 border border-white/5 rounded-[3rem] p-12 text-center shadow-2xl">
          <h2 className="text-3xl font-black text-white mb-2">Treinamento de</h2>
          <h3 className="text-xl font-bold text-indigo-400 mb-8">{deck.name}</h3>
          
          <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-6 mb-8 flex items-center justify-between">
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Tempo Total</p>
              <p className="text-white font-black text-xl">{deck.durationMinutes} Minutos</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Questões</p>
              <p className="text-white font-black text-xl">{deck.cards.length}</p>
            </div>
          </div>

          <div className="space-y-6 mb-10 text-left">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Identificação do Aluno</label>
              <div className="space-y-3">
                <input type="text" placeholder="Seu Nome Completo" value={student.name} onChange={e => setStudent(p => ({...p, name: e.target.value}))} className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"/>
                <input type="tel" placeholder="Seu WhatsApp" value={student.phone} onChange={e => setStudent(p => ({...p, phone: e.target.value}))} className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"/>
              </div>
            </div>
          </div>

          <button 
            disabled={!student.name || !student.phone} 
            onClick={() => setStep('play')} 
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-500 disabled:opacity-20 transition-all"
          >
            Iniciar Treino
          </button>
          <button onClick={onBack} className="mt-6 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:text-white transition-colors">Voltar</button>
        </div>
      </div>
    );
  }

  if (step === 'final') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-lg bg-slate-900 border border-white/5 rounded-[3rem] p-12 text-center shadow-2xl">
          <div className="text-6xl font-black text-indigo-400 mb-6">{(finalScore * 100).toFixed(0)}%</div>
          <h2 className="text-3xl font-black text-white mb-4">Treino Concluído!</h2>
          <p className="text-slate-500 font-medium mb-10">Você completou {Object.keys(results).length} de {deck.cards.length} cards deste treinamento.</p>
          
          <div className="grid gap-4">
            <button onClick={shareWithTeacher} className="w-full py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl hover:bg-emerald-500 transition-all flex items-center justify-center gap-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Compartilhar Resultado
            </button>
            <button onClick={onBack} className="w-full py-5 bg-white/5 text-white font-black rounded-2xl hover:bg-white/10 transition-all">Voltar ao Início</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-slate-900/50 border border-white/5 px-8 py-4 rounded-3xl">
        <div className="flex flex-col">
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Progresso</span>
           <span className="text-white font-bold text-sm">{currentIndex + 1} / {deck.cards.length}</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="w-48 h-2 bg-slate-950 rounded-full overflow-hidden hidden md:block">
            <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${((currentIndex + 1) / deck.cards.length) * 100}%` }} />
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Tempo Restante</span>
            <span className={`font-mono font-bold text-lg ${timeLeft < 60 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-white/5 rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8">
           <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-xl">?</div>
        </div>
        
        <h3 className="text-3xl font-bold text-white mb-10 leading-tight pr-12">{currentCard.question}</h3>
        
        <div className="relative">
          <textarea 
            value={userResponse} 
            onChange={e => setUserResponse(e.target.value)} 
            disabled={results[currentIndex] !== undefined}
            placeholder="Sua resposta técnica..." 
            className="w-full h-48 bg-slate-950 border border-white/5 rounded-[2rem] p-8 text-white text-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none mb-8 placeholder:text-slate-700"
          />
          {results[currentIndex] === undefined && (
             <div className="absolute bottom-12 right-6 text-[10px] font-black text-slate-600 uppercase tracking-widest">IA Corretora Ativa</div>
          )}
        </div>

        {results[currentIndex] === undefined ? (
          <button 
            onClick={handleGrade} 
            disabled={isAnalyzing || !userResponse.trim()} 
            className="w-full py-6 bg-indigo-600 text-white font-black rounded-[2rem] shadow-xl hover:bg-indigo-500 disabled:opacity-20 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            {isAnalyzing ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Analisando Resposta...
              </>
            ) : "Confirmar e Avaliar"}
          </button>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-bottom-4">
            <div className="p-8 bg-indigo-600/10 border border-indigo-500/20 rounded-[2rem] flex items-center gap-8">
              <div className="text-5xl font-black text-indigo-400">{results[currentIndex].score}%</div>
              <div>
                 <p className="text-indigo-300 italic font-medium leading-snug mb-1">Feedback do Tutor:</p>
                 <p className="text-white font-bold">"{results[currentIndex].feedback}"</p>
              </div>
            </div>
            
            <div className="flex gap-4">
               <button onClick={handleAskExplanation} disabled={isExplaining} className="flex-1 py-5 bg-white/5 text-white font-bold text-xs uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all border border-white/5">
                 {isExplaining ? "Processando..." : "Gabarito + Aula IA"}
               </button>
               <button onClick={() => {
                 if (currentIndex < deck.cards.length - 1) {
                   setCurrentIndex(prev => prev + 1);
                   setUserResponse('');
                   setExplanation(null);
                 } else {
                   handleFinish();
                 }
               }} className="flex-1 py-5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg hover:bg-indigo-500 transition-all">Próximo Desafio</button>
            </div>
          </div>
        )}
      </div>

      {explanation && (
        <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 animate-in fade-in zoom-in duration-300">
           <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
              </div>
              <div>
                <h4 className="text-white font-black text-xs uppercase tracking-widest">Insights do Professor IA</h4>
                <p className="text-slate-500 text-[10px] font-bold uppercase">Baseado em RAG e Contexto Técnico</p>
              </div>
           </div>
           <div className="space-y-6">
              <div className="p-6 bg-slate-950 rounded-2xl border border-white/5">
                 <p className="text-[10px] font-black uppercase text-indigo-400 mb-2">Resposta Esperada (Gabarito)</p>
                 <p className="text-white font-medium text-lg leading-relaxed">{currentCard.answer}</p>
              </div>
              <div className="prose prose-invert max-w-none text-slate-400 leading-relaxed font-medium bg-indigo-500/5 p-8 rounded-2xl border border-indigo-500/10">
                {explanation}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default FlashcardPlayer;
