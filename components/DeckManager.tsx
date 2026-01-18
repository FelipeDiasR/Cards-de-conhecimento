
import React, { useState } from 'react';
import { Deck, Flashcard } from '../types';
import { parseCSV } from '../data/initialData';

interface DeckManagerProps {
  onAddDeck: (deck: Deck) => void;
  onBack: () => void;
}

const DeckManager: React.FC<DeckManagerProps> = ({ onAddDeck, onBack }) => {
  const [deckName, setDeckName] = useState('');
  const [duration, setDuration] = useState(15);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setFileContent(event.target?.result as string);
      reader.readAsText(file);
    }
  };

  const handleCreate = () => {
    if (!deckName || !fileContent) {
      setError('Preencha o nome e selecione o CSV.');
      return;
    }
    try {
      const cards = parseCSV(fileContent);
      if (cards.length === 0) throw new Error();
      onAddDeck({
        id: `deck-${Date.now()}`,
        name: deckName,
        cards,
        createdAt: Date.now(),
        durationMinutes: duration
      });
    } catch (err) {
      setError('Erro ao processar o arquivo CSV.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl">
        <h2 className="text-3xl font-black text-white mb-8">Novo Treinamento</h2>
        <div className="space-y-8">
          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-3">Título</label>
            <input type="text" value={deckName} onChange={(e) => setDeckName(e.target.value)} placeholder="Ex: Machine Learning Avançado" className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"/>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-3">Tempo de Duração ({duration} min)</label>
            <input type="range" min="5" max="60" step="5" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"/>
            <div className="flex justify-between text-[10px] text-slate-600 font-bold mt-2 px-1">
              <span>5 MIN</span>
              <span>30 MIN</span>
              <span>60 MIN</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-3">Arquivo de Cards</label>
            <div className="relative border-2 border-dashed border-slate-700 rounded-2xl p-10 text-center hover:border-indigo-500/50 transition-all cursor-pointer">
              <input type="file" accept=".csv" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer"/>
              <svg className="w-10 h-10 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
              <p className="text-slate-400 font-medium">{fileContent ? 'Arquivo Carregado!' : 'Arraste seu CSV aqui'}</p>
            </div>
          </div>

          {error && <div className="text-red-400 text-sm font-bold bg-red-900/20 p-4 rounded-xl border border-red-500/20">{error}</div>}

          <button onClick={handleCreate} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all shadow-xl active:scale-95 text-lg">Criar Plataforma de Treino</button>
          <button onClick={onBack} className="w-full text-slate-500 font-bold uppercase text-xs tracking-widest">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default DeckManager;
