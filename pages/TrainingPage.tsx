import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Deck, Attempt } from '../types';
import FlashcardPlayer from '../components/FlashcardPlayer';
import { getDeck, saveAttempt } from '../services/firebase';
import { useTheme } from '../contexts/ThemeContext';

const TrainingPage: React.FC = () => {
  const navigate = useNavigate();
  const { deckId } = useParams();
  const { isDark } = useTheme();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDeck();
  }, [deckId]);

  const loadDeck = async () => {
    if (!deckId) {
      setError('ID do treinamento não encontrado');
      setLoading(false);
      return;
    }

    console.log('🔍 TrainingPage - Tentando carregar deck:');
    console.log('  - deckId recebido:', deckId);
    console.log('  - URL atual:', window.location.href);

    try {
      // Busca do Firebase
      const firebaseDeck = await getDeck(deckId);
      console.log('  - Resultado do Firebase:', firebaseDeck ? '✅ Encontrado' : '❌ Não encontrado');
      
      if (firebaseDeck) {
        console.log('  - Deck carregado:', firebaseDeck.name, '- Cards:', firebaseDeck.cards.length);
        setDeck(firebaseDeck);
      } else {
        console.error('  - ❌ Deck não existe no Firebase com ID:', deckId);
        setError('Treinamento não encontrado');
      }
    } catch (err) {
      console.error('❌ Erro ao carregar deck:', err);
      setError('Erro ao carregar treinamento');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async (attempt: Attempt) => {
    // 1. Salva resultado localmente
    const savedAttempts = localStorage.getItem('knowledge_ia_results');
    const attempts = savedAttempts ? JSON.parse(savedAttempts) : [];
    attempts.unshift(attempt);
    localStorage.setItem('knowledge_ia_results', JSON.stringify(attempts));

    // 2. Salva no Firebase
    try {
      await saveAttempt(attempt);
      console.log('✅ Resultado salvo no Firebase com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao salvar no Firebase:', error);
      // Continua mesmo se falhar, pois já salvou localmente
    }

    // 3. Envia webhook se configurado
    const config = localStorage.getItem('teacher_config');
    if (config) {
      try {
        const { webhook } = JSON.parse(config);
        if (webhook) {
          fetch(webhook, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(attempt)
          }).catch(err => console.error('Erro ao enviar webhook:', err));
        }
      } catch (e) {}
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#020617]' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4 ${isDark ? 'border-indigo-600' : 'border-indigo-500'}`}></div>
          <p className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Carregando treinamento...</p>
        </div>
      </div>
    );
  }

  if (error || !deck) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#020617]' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <p className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>{error || 'Treinamento não encontrado'}</p>
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-indigo-600 text-white font-black rounded-xl uppercase text-sm hover:bg-indigo-700 transition-all">Voltar ao Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#020617]' : 'bg-slate-50'}`}>
      <FlashcardPlayer 
        deck={deck}
        isAdmin={false}
        onFinish={handleFinish}
        onBack={() => navigate('/')}
      />
    </div>
  );
};

export default TrainingPage;
