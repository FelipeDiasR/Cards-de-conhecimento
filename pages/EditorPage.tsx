import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Deck } from '../types';
import DeckManager from '../components/DeckManager';
import { createDeck, getDeck, updateDeck } from '../services/firebase';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const EditorPage: React.FC = () => {
  const navigate = useNavigate();
  const { deckId } = useParams();
  const { isDark } = useTheme();
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (deckId) {
      loadDeck();
    }
  }, [deckId]);

  const loadDeck = async () => {
    if (!deckId) return;
    
    setLoading(true);
    try {
      const deck = await getDeck(deckId);
      if (deck) {
        setEditingDeck(deck);
      } else {
        showToast('Treinamento não encontrado');
      }
    } catch (error) {
      console.error('Erro ao carregar deck:', error);
      showToast('Erro ao carregar treinamento');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveDeck = async (deck: Deck) => {
    setLoading(true);
    try {
      if (deckId && editingDeck) {
        // Atualizar deck existente no Firebase
        await updateDeck(deckId, deck);
        showToast('Treinamento atualizado!');
      } else {
        // Criar novo deck no Firebase
        const newId = await createDeck(deck);
        showToast('Treinamento criado com sucesso!');
        console.log('✅ Deck criado no Firebase com ID:', newId);
      }
      
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      console.error('❌ Erro ao salvar deck no Firebase:', error);
      showToast('Erro ao salvar no Firebase');
    } finally {
      setLoading(false);
    }
  };

  if (loading && deckId) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#020617]' : 'bg-slate-50'}`}>
        <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Carregando...</div>
      </div>
    );
  }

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
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <h1 className={`text-xl font-black tracking-tighter uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>Flashcards</h1>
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

      <DeckManager 
        initialDeck={editingDeck}
        onAddDeck={handleSaveDeck}
        onBack={() => navigate('/')}
      />
    </div>
  );
};

export default EditorPage;
