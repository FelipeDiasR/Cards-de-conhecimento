
import React, { useState, useEffect } from 'react';
import { Deck, Flashcard } from '../types';
import { parseCSV } from '../data/initialData';

interface DeckManagerProps {
  initialDeck?: Deck;
  onAddDeck: (deck: Deck) => void;
  onBack: () => void;
}

const DeckManager: React.FC<DeckManagerProps> = ({ initialDeck, onAddDeck, onBack }) => {
  const [deckName, setDeckName] = useState(initialDeck?.name || '');
  const [duration, setDuration] = useState(initialDeck?.durationMinutes || 15);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileContent(event.target?.result as string);
        setError(null);
      };
      reader.readAsText(file);
    }
  };

  const handleCreate = () => {
    if (!deckName) {
      setError('O nome do treinamento é obrigatório.');
      return;
    }
    
    // Se não subiu arquivo novo, mas é edição, mantém os cards antigos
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
        id: initialDeck?.id || `deck-${Date.now()}`,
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
      <div className="bg-slate-900 border border-white/5 rounded-[2.5rem] p-10 shadow-2xl">
        <h2 className="text-3xl font-black text-white mb-8">
          {initialDeck ? 'Editar Treinamento' : 'Novo Treinamento'}
        </h2>
        <div className="space-y-8">
          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-3">Título do Treino</label>
            <input 
              type="text" 
              value={deckName} 
              onChange={(e) => setDeckName(e.target.value)} 
              placeholder="Ex: Machine Learning Avançado" 
              className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-700 font-medium"
            />
          </div>

          <div>
            <div className="flex justify-between items-end mb-3">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest block">Tempo de Duração</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  value={duration} 
                  onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-16 bg-slate-950 border border-white/5 rounded-lg px-2 py-1 text-center text-indigo-400 font-black text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <span className="text-[10px] font-black text-slate-600 uppercase">Minutos</span>
              </div>
            </div>
            <input 
              type="range" 
              min="1" 
              max="120" 
              step="1" 
              value={duration} 
              onChange={(e) => setDuration(parseInt(e.target.value))} 
              className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-700 font-bold mt-2 px-1">
              <span>1 MIN</span>
              <span>60 MIN</span>
              <span>120 MIN</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-3">
              {initialDeck ? 'Substituir Cards (Opcional)' : 'Arquivo de Cards'}
            </label>
            <div className="relative border-2 border-dashed border-white/5 rounded-2xl p-10 text-center hover:border-indigo-500/50 transition-all cursor-pointer bg-slate-950/50">
              <input type="file" accept=".csv" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer"/>
              <svg className="w-10 h-10 text-slate-700 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
                {fileContent ? 'Novo arquivo carregado!' : initialDeck ? 'Clique para trocar o CSV' : 'Arraste seu CSV aqui'}
              </p>
              {initialDeck && !fileContent && <p className="text-[10px] text-slate-600 mt-2">Mantendo {initialDeck.cards.length} cards atuais</p>}
            </div>
          </div>

          {error && <div className="text-red-400 text-xs font-black uppercase tracking-widest bg-red-900/10 p-4 rounded-xl border border-red-500/10 text-center">{error}</div>}

          <div className="flex flex-col gap-4">
            <button onClick={handleCreate} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all shadow-xl active:scale-95 text-lg uppercase tracking-tighter">
              {initialDeck ? 'Salvar Alterações' : 'Criar Plataforma de Treino'}
            </button>
            <button onClick={onBack} className="w-full text-slate-500 font-black uppercase text-[10px] tracking-widest hover:text-white transition-colors">Voltar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeckManager;
