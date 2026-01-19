
import React, { useState, useEffect } from 'react';
import { Deck, Flashcard } from '../types';
import { parseCSV } from '../data/initialData';
import { useTheme } from '../contexts/ThemeContext';

interface DeckManagerProps {
  initialDeck?: Deck | null;
  onAddDeck: (deck: Deck) => void;
  onBack: () => void;
}

const DeckManager: React.FC<DeckManagerProps> = ({ initialDeck, onAddDeck, onBack }) => {
  const { isDark } = useTheme();
  const [deckName, setDeckName] = useState(initialDeck?.name || '');
  const [duration, setDuration] = useState(initialDeck?.durationMinutes || 15);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileContent(event.target?.result as string);
        setError(null);
        setSuccess(true);
      };
      reader.readAsText(file);
    }
  };

  const handleCreate = () => {
    if (!deckName) {
      setError('O nome do treinamento é obrigatório.');
      return;
    }
    
    // Se for edição, o arquivo é opcional. Se for novo, é obrigatório.
    if (!fileContent && !initialDeck) {
      setError('Selecione o arquivo CSV.');
      return;
    }

    try {
      const cards = fileContent ? parseCSV(fileContent) : (initialDeck?.cards || []);
      
      if (cards.length === 0) {
        setError('O arquivo CSV parece estar vazio ou inválido.');
        return;
      }

      onAddDeck({
        id: initialDeck?.id || '', // Firebase vai gerar o ID
        name: deckName,
        cards,
        createdAt: initialDeck?.createdAt || Date.now(),
        durationMinutes: duration
      });
    } catch (err) {
      setError('Erro ao processar o arquivo CSV.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className={`rounded-[2.5rem] p-10 shadow-2xl border ${
        isDark 
          ? 'bg-slate-900 border-white/5'
          : 'bg-white border-slate-200'
      }`}>
        <div className="flex justify-between items-center mb-8">
          <h2 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {initialDeck ? 'Configurar Treino' : 'Novo Treinamento'}
          </h2>
          {initialDeck && (
            <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full border ${
              isDark 
                ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
            }`}>Modo Edição</span>
          )}
        </div>

        <div className="space-y-8">
          <div>
            <label className={`text-xs font-black uppercase tracking-widest block mb-3 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Título do Treino</label>
            <input 
              type="text" 
              value={deckName} 
              onChange={(e) => setDeckName(e.target.value)} 
              placeholder="Ex: Marketing de Influência Avançado" 
              className={`w-full rounded-2xl px-6 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium border ${
                isDark 
                  ? 'bg-slate-950 border-white/5 text-white placeholder:text-slate-700'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          <div>
            <div className="flex justify-between items-end mb-3">
              <label className={`text-xs font-black uppercase tracking-widest block ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Tempo de Duração (5 - 60 min)</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  min="5"
                  max="60"
                  value={duration} 
                  onChange={(e) => setDuration(Math.min(60, Math.max(5, parseInt(e.target.value) || 5)))}
                  className={`w-16 rounded-lg px-2 py-1 text-center font-black text-sm outline-none focus:ring-1 focus:ring-indigo-500 border ${
                    isDark 
                      ? 'bg-slate-950 border-white/5 text-indigo-400'
                      : 'bg-slate-50 border-slate-200 text-indigo-600'
                  }`}
                />
                <span className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Minutos</span>
              </div>
            </div>
            <input 
              type="range" 
              min="5" 
              max="60" 
              step="1" 
              value={duration} 
              onChange={(e) => setDuration(parseInt(e.target.value))} 
              className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-500 ${isDark ? 'bg-slate-950' : 'bg-slate-200'}`}
            />
            <div className={`flex justify-between mt-2 text-[9px] font-black uppercase ${isDark ? 'text-slate-700' : 'text-slate-500'}`}>
              <span>5 min</span>
              <span>60 min</span>
            </div>
          </div>

          <div>
            <label className={`text-xs font-black uppercase tracking-widest block mb-3 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
              {initialDeck ? 'Substituir Cards (Opcional - CSV)' : 'Arquivo de Cards (CSV)'}
            </label>
            <div className={`relative border-2 border-dashed rounded-2xl p-10 text-center hover:border-indigo-500/50 transition-all cursor-pointer ${
              isDark 
                ? 'border-white/5 bg-slate-950/50'
                : 'border-slate-300 bg-slate-50'
            }`}>
              <input type="file" accept=".csv" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer"/>
              <svg className={`w-10 h-10 mx-auto mb-3 ${isDark ? 'text-slate-700' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
              <p className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                {fileContent ? 'Novo arquivo selecionado' : initialDeck ? 'Clique para atualizar o conteúdo CSV' : 'Arraste seu CSV aqui'}
              </p>
            </div>
            {success && (
              <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-center font-black text-xs uppercase animate-in zoom-in">
                ✅ Arquivo carregado com sucesso!
              </div>
            )}
            {initialDeck && !fileContent && (
              <p className={`mt-2 text-[9px] uppercase text-center italic tracking-widest ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>Mantendo os cards atuais do treinamento.</p>
            )}
          </div>

          {error && <div className="text-red-400 text-xs font-black uppercase tracking-widest bg-red-900/10 p-4 rounded-xl border border-red-500/10 text-center">{error}</div>}

          <div className="flex flex-col gap-4">
            <button 
              onClick={handleCreate} 
              className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all shadow-xl active:scale-95 text-lg uppercase tracking-tighter"
            >
              {initialDeck ? 'Atualizar Treinamento' : 'Criar Plataforma de Treino'}
            </button>
            <button 
              onClick={onBack} 
              className={`w-full font-black uppercase text-[10px] tracking-widest transition-colors ${
                isDark 
                  ? 'text-slate-500 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cancelar e Voltar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeckManager;
