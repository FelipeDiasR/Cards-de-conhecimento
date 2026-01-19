
import React, { useState, useEffect, useRef } from 'react';
import { Flashcard, Deck, Attempt, CardAnswer } from '../types';
import { gradeStudentAnswer, explainConcept } from '../services/gemini';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from './ThemeToggle';

interface FlashcardPlayerProps {
  deck: Deck;
  isAdmin?: boolean;
  onFinish: (attempt: Attempt) => void;
  onBack: () => void;
}

const FlashcardPlayer: React.FC<FlashcardPlayerProps> = ({ deck, isAdmin, onFinish, onBack }) => {
  const { isDark } = useTheme();
  const [step, setStep] = useState<'intro' | 'play' | 'final' | 'thanks'>('intro');
  const [student, setStudent] = useState({ name: '', phone: '' });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [results, setResults] = useState<Record<number, { score: number, feedback: string }>>({});
  const [answers, setAnswers] = useState<CardAnswer[]>([]); // Novo: armazena detalhes de cada resposta
  const [timeLeft, setTimeLeft] = useState(deck.durationMinutes * 60);
  const [finalGrade, setFinalGrade] = useState(0);
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);

  const timerRef = useRef<any>(null);
  const linkedinUrl = "https://www.linkedin.com/in/fabianomiranda/";

  const currentCard = deck.cards[currentIndex];
  const isMultipleChoice = currentCard.options && currentCard.options.length > 0;
  const pointsPerQuestion = 100 / deck.cards.length;

  useEffect(() => {
    if (step === 'play' && !timerRef.current) {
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
    let totalPoints = 0;
    for (let i = 0; i < deck.cards.length; i++) {
      if (results[i]) totalPoints += (results[i].score / 100) * pointsPerQuestion;
    }
    const finalScoreValue = Math.min(100, Math.max(0, totalPoints));
    setFinalGrade(finalScoreValue);
    
    onFinish({
      id: `att-${Date.now()}`,
      deckId: deck.id,
      deckName: deck.name,
      studentName: student.name,
      studentPhone: student.phone,
      finalScore: finalScoreValue / 100,
      completedAt: Date.now(),
      totalCards: deck.cards.length,
      answeredCards: Object.keys(results).length,
      answers: answers // Novo: inclui todas as respostas detalhadas
    });
    setStep('final');
  };

  const handleGrade = async (choiceValue?: string) => {
    const responseToGrade = choiceValue || userResponse;
    if (!responseToGrade.trim()) return;
    setIsAnalyzing(true);
    setExplanation(null);
    
    let result;
    if (isMultipleChoice) {
      const isCorrect = responseToGrade.toLowerCase() === currentCard.answer.toLowerCase();
      result = { score: isCorrect ? 100 : 0, feedback: isCorrect ? "Excelente! Resposta correta." : `Incorreto. A resposta era: ${currentCard.answer}` };
    } else {
      result = await gradeStudentAnswer(currentCard.question, currentCard.answer, responseToGrade);
    }
    
    setResults(prev => ({ ...prev, [currentIndex]: result }));
    
    // Novo: Salva detalhes da resposta
    const cardAnswer: CardAnswer = {
      cardId: currentCard.id,
      question: currentCard.question,
      correctAnswer: currentCard.answer,
      userAnswer: responseToGrade,
      score: result.score,
      feedback: result.feedback,
      answeredAt: Date.now()
    };
    setAnswers(prev => [...prev, cardAnswer]);
    
    setIsAnalyzing(false);
  };

  const handleAskExplanation = async () => {
    setIsExplaining(true);
    const exp = await explainConcept(currentCard.question, currentCard.answer);
    setExplanation(exp);
    setIsExplaining(false);
  };

  const shareWithTeacher = () => {
    const config = JSON.parse(localStorage.getItem('teacher_config') || '{"phone":"5511992536266"}');
    const gradeFormatted = finalGrade.toFixed(1);
    const rawText = `*RELATÓRIO DE TREINAMENTO*\n\n` +
                 `*Aluno:* ${student.name}\n` +
                 `*Treinamento:* ${deck.name}\n` +
                 `*Nota Final:* ${gradeFormatted} / 100\n\n` +
                 `_Powered by Fabiano Miranda_\n` +
                 `Conecte-se: ${linkedinUrl}`;
    window.open(`https://wa.me/${config.phone}?text=${encodeURIComponent(rawText)}`, '_blank');
  };

  if (step === 'intro') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pop">
        <div className={`w-full max-w-lg rounded-[3rem] p-12 text-center shadow-2xl border ${
          isDark 
            ? 'glass-card border-white/10'
            : 'bg-white border-slate-200'
        }`}>
          <h2 className={`text-3xl font-black mb-2 uppercase tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>Treinamento IA</h2>
          <h3 className={`text-xl font-bold mb-8 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{deck.name}</h3>
          
          <div className={`rounded-2xl p-6 mb-8 flex items-center justify-between text-left border ${
            isDark 
              ? 'bg-slate-950/50 border-white/5'
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div>
              <p className={`text-[9px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Tempo Limite</p>
              <p className={`font-black text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{deck.durationMinutes} min</p>
            </div>
            <div className="text-right">
              <p className={`text-[9px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Total de Cards</p>
              <p className={`font-black text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{deck.cards.length}</p>
            </div>
          </div>

          <div className="space-y-4 mb-10 text-left">
            <input 
              type="text" 
              placeholder="Seu Nome Completo" 
              value={student.name} 
              onChange={e => setStudent(p => ({...p, name: e.target.value}))} 
              className={`w-full rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-medium border ${
                isDark 
                  ? 'bg-slate-950/50 border-white/5 text-white placeholder:text-slate-600'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
              }`}
            />
            <input 
              type="tel" 
              placeholder="Seu WhatsApp (ex: 11999999999)" 
              value={student.phone} 
              onChange={e => setStudent(p => ({...p, phone: e.target.value}))} 
              className={`w-full rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-medium border ${
                isDark 
                  ? 'bg-slate-950/50 border-white/5 text-white placeholder:text-slate-600'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          <button 
            disabled={!student.name} 
            onClick={() => setStep('play')} 
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-500 disabled:opacity-20 transition-all uppercase text-sm tracking-widest"
          >
            Começar Agora
          </button>
          
          <p className={`mt-6 text-[9px] font-bold uppercase tracking-widest italic ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Powered by Fabiano Miranda</p>
        </div>
      </div>
    );
  }

  if (step === 'final') {
    const isSuccess = finalGrade >= 70;
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pop">
        <div className={`w-full max-w-lg rounded-[3.5rem] p-12 text-center shadow-2xl border ${
          isDark 
            ? 'glass-card border-white/10'
            : 'bg-white border-slate-200'
        }`}>
          <h2 className={`text-4xl font-black mb-2 ${isSuccess ? 'text-emerald-400' : 'text-rose-400'}`}>TREINO CONCLUÍDO</h2>
          <div className={`rounded-[2.5rem] p-10 mb-8 border shadow-inner ${
            isDark 
              ? 'bg-slate-950/50 border-white/5'
              : 'bg-slate-50 border-slate-200'
          }`}>
             <span className={`text-7xl font-black ${isSuccess ? 'text-emerald-400' : 'text-rose-400'}`}>{finalGrade.toFixed(1)}</span>
             <p className={`text-[10px] font-black uppercase mt-4 tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Sua Nota Final</p>
          </div>
          
          <div className="space-y-4">
            <button onClick={shareWithTeacher} className="w-full py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl hover:bg-emerald-500 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              Enviar para o WhatsApp do Professor
            </button>
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="w-full py-5 bg-[#0077B5] text-white font-black rounded-2xl shadow-xl hover:bg-[#005885] transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22.23 0H1.77C.8 0 0 .77 0 1.72v20.56C0 23.23.8 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.2 0 22.23 0zM7.12 20.45H3.56V9h3.56v11.45zM5.34 7.43c-1.14 0-2.06-.92-2.06-2.06 0-1.14.92-2.06 2.06-2.06 1.14 0 2.06.92 2.06 2.06 0 1.14-.92 2.06-2.06 2.06zM20.45 20.45h-3.56v-5.6c0-1.34-.03-3.06-1.87-3.06-1.87 0-2.15 1.46-2.15 2.96v5.7h-3.56V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29z"/></svg>
              Conectar com Fabiano Miranda
            </a>
          </div>
          
          <button 
            onClick={() => setStep('thanks')} 
            className={`w-full mt-10 py-3 font-bold uppercase text-[9px] tracking-[0.3em] transition-all ${
              isDark 
                ? 'text-slate-600 hover:text-white'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Encerrar e Sair
          </button>
        </div>
      </div>
    );
  }

  if (step === 'thanks') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-pop">
        <h2 className={`text-4xl font-black mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Finalizado!</h2>
        <p className={`mb-10 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Seus dados foram enviados ao n8n e registrados na planilha.</p>
        <div className="flex flex-col gap-4">
          <button onClick={onBack} className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-500 transition-all shadow-xl">Voltar ao Início</button>
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className={`font-black uppercase text-[10px] tracking-widest py-2 hover:underline ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Powered by Fabiano Miranda</a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32">
      {/* Header com timer e botão de tema */}
      <div className={`flex justify-between items-center px-8 py-5 rounded-3xl sticky top-6 z-40 shadow-2xl border ${
        isDark 
          ? 'glass-card border-white/10'
          : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className={`text-[9px] font-black uppercase mb-1 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Questão Atual</span>
            <span className={`font-black text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentIndex + 1} / {deck.cards.length}</span>
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-col items-end">
          <span className={`text-[9px] font-black uppercase mb-1 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Tempo de Treino</span>
          <span className={`font-mono font-black text-xl ${timeLeft < 60 ? 'text-red-500 animate-pulse' : isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className={`rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden border ${
        isDark 
          ? 'glass-card border-white/5'
          : 'bg-white border-slate-200'
      }`}>
        <h3 className={`text-2xl font-bold mb-10 leading-relaxed ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentCard.question}</h3>
        
        {!results[currentIndex] ? (
          <div className="space-y-6 animate-pop">
            {isMultipleChoice ? (
              <div className="grid grid-cols-1 gap-4">
                {currentCard.options?.map((option, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => handleGrade(option)} 
                    className={`w-full text-left p-6 border rounded-2xl transition-all group flex items-center gap-4 active:scale-95 ${
                      isDark 
                        ? 'bg-slate-950/50 border-white/5 hover:bg-indigo-600 text-white'
                        : 'bg-slate-50 border-slate-200 hover:bg-indigo-600 hover:text-white text-slate-900'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black ${
                      isDark 
                        ? 'bg-white/5 group-hover:bg-white/20'
                        : 'bg-slate-200 group-hover:bg-white/20'
                    }`}>{String.fromCharCode(65 + idx)}</div>
                    <span className="text-lg font-medium">{option}</span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <textarea 
                  value={userResponse} 
                  onChange={e => setUserResponse(e.target.value)} 
                  placeholder="Sua resposta técnica..." 
                  className={`w-full h-56 rounded-[2rem] p-8 text-lg outline-none focus:ring-1 focus:ring-indigo-500 transition-all resize-none font-medium shadow-inner border ${
                    isDark 
                      ? 'bg-slate-950/50 border-white/5 text-white placeholder:text-slate-600'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                <button 
                  onClick={() => handleGrade()} 
                  disabled={isAnalyzing || !userResponse.trim()} 
                  className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-500 disabled:opacity-20 transition-all uppercase text-sm"
                >
                  {isAnalyzing ? "IA Analisando..." : "Submeter Resposta"}
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-8 animate-pop">
            {/* Bloco de Feedback Imediato */}
            <div className={`p-8 ${results[currentIndex].score >= 50 ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'} border rounded-3xl flex items-center gap-8 shadow-inner`}>
              <div className="flex flex-col items-center justify-center min-w-[100px] border-r border-white/5 pr-8">
                <div className={`text-5xl font-black ${results[currentIndex].score >= 50 ? 'text-emerald-400' : 'text-rose-400'}`}>{results[currentIndex].score}</div>
                <span className="text-[8px] font-black text-slate-500 uppercase mt-2">Score</span>
              </div>
              <p className={`font-bold text-lg leading-relaxed flex-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{results[currentIndex].feedback}</p>
            </div>

            {/* Seção de Análise do Tutor IA */}
            {!explanation ? (
              <button 
                onClick={handleAskExplanation} 
                disabled={isExplaining}
                className={`w-full py-4 border rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-3 ${
                  isDark 
                    ? 'bg-white/5 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/10'
                    : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                {isExplaining ? (
                  <>
                    <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                    Tutor IA Analisando...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                    Pedir Explicação Profunda ao Tutor IA
                  </>
                )}
              </button>
            ) : (
              <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-[2rem] p-8 animate-pop">
                <div className="flex items-center gap-2 mb-4 text-indigo-400">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                   <span className="text-[10px] font-black uppercase tracking-widest">Análise do Tutor Profissional</span>
                </div>
                <div className={`prose prose-invert max-w-none ${isDark ? '' : 'prose-slate'}`}>
                  <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{explanation}</p>
                </div>
              </div>
            )}
            
            <button onClick={() => {
              if (currentIndex < deck.cards.length - 1) { setCurrentIndex(prev => prev + 1); setUserResponse(''); setExplanation(null); } else { handleFinish(); }
            }} className="w-full py-6 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-500 transition-all uppercase tracking-widest text-sm">
              {currentIndex < deck.cards.length - 1 ? "Próxima Pergunta" : "Finalizar e Ver Nota Final"}
            </button>
          </div>
        )}
      </div>

      {/* Botão de Saída Antecipada com Disclaimer de Segurança */}
      <div className={`flex flex-col items-center gap-4 mt-12 p-8 rounded-[2rem] border ${
        isDark 
          ? 'bg-slate-900/40 border-white/5'
          : 'bg-slate-50 border-slate-200'
      }`}>
        <button 
          onClick={() => setIsConfirmingFinish(true)} 
          className="px-12 py-4 bg-rose-600/10 text-rose-400 hover:bg-rose-600 hover:text-white border border-rose-500/20 rounded-2xl transition-all text-[11px] font-black uppercase tracking-[0.2em] shadow-lg active:scale-95"
        >
          Encerrar Treinamento Agora
        </button>
        <div className="flex flex-col gap-1 items-center px-4">
          <p className={`text-[10px] uppercase font-black tracking-widest text-center leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
             ⚠️ IMPORTANTE: Ao encerrar agora, seus resultados parciais serão enviados imediatamente.
          </p>
          <p className={`text-[9px] uppercase font-bold tracking-widest text-center leading-relaxed ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>
             Sua nota será calculada com base apenas nas questões respondidas até este momento.
          </p>
        </div>
      </div>

      {isConfirmingFinish && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-md animate-pop">
          <div className={`p-12 rounded-[3.5rem] max-w-lg w-full text-center shadow-2xl border ${
            isDark 
              ? 'glass-card border-white/10'
              : 'bg-white border-slate-200'
          }`}>
            <h3 className={`text-2xl font-black mb-6 uppercase tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>Confirmar Encerramento?</h3>
            <p className={`text-sm mb-10 leading-relaxed font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Seu progresso será registrado e os dados enviados para a planilha de controle e para o n8n. Deseja prosseguir?</p>
            <div className="flex flex-col gap-4">
              <button onClick={handleFinish} className="w-full py-5 bg-rose-600 text-white font-black rounded-2xl uppercase text-sm shadow-xl active:scale-95 transition-all hover:bg-rose-700">Sim, Salvar e Encerrar</button>
              <button 
                onClick={() => setIsConfirmingFinish(false)} 
                className={`w-full py-5 font-bold rounded-2xl uppercase text-[10px] tracking-widest border ${
                  isDark 
                    ? 'bg-white/5 text-slate-400 border-white/5'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                Voltar ao Treinamento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlashcardPlayer;
