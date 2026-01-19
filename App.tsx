
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import EditorPage from './pages/EditorPage';
import TrainingPage from './pages/TrainingPage';
import ResultsPage from './pages/ResultsPage';
import { ThemeProvider } from './contexts/ThemeContext';

const App: React.FC = () => {
  const [teacherConfig, setTeacherConfig] = useState({
    phone: '5511992536266',
    webhook: '',
    showSettings: false
  });

  const [toast, setToast] = useState<string | null>(null);
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);

  React.useEffect(() => {
    const savedConfig = localStorage.getItem('teacher_config');
    if (savedConfig) {
      try { 
        setTeacherConfig(prev => ({ ...prev, ...JSON.parse(savedConfig) })); 
      } catch (e) {}
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const sendWebhook = async (attempt: any, isTest = false) => {
    if (!teacherConfig.webhook) {
      if (isTest) showToast("Insira um link de Webhook primeiro!");
      return;
    }
    
    if (isTest) setIsTestingWebhook(true);

    try {
      await fetch(teacherConfig.webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attempt)
      });
      
      if (isTest) {
        showToast("Teste enviado com sucesso!");
        setIsTestingWebhook(false);
      }
    } catch (e) { 
      console.error("Erro Webhook:", e); 
      if (isTest) {
        showToast("Enviado (verifique se o dado chegou).");
        setIsTestingWebhook(false);
      }
    }
  };

  const handleTestWebhook = () => {
    const testPayload = {
      id: "teste-" + Math.random().toString(36).substring(2, 7),
      deckName: "Teste de Conexão",
      studentName: "Admin Teste",
      studentPhone: teacherConfig.phone,
      finalScore: 0.95,
      completedAt: Date.now(),
      totalCards: 10,
      answeredCards: 10
    };
    sendWebhook(testPayload, true);
  };

  const saveConfig = () => {
    localStorage.setItem('teacher_config', JSON.stringify({ phone: teacherConfig.phone, webhook: teacherConfig.webhook }));
    setTeacherConfig(p => ({ ...p, showSettings: false }));
    showToast("Configurações salvas!");
  };

  const copyExampleJson = () => {
    const example = {
      id: "att-12345",
      deckId: "default-ia",
      deckName: "Introdução à IA",
      studentName: "João Silva",
      studentPhone: "5511999999999",
      finalScore: 0.85,
      completedAt: 1715000000000,
      totalCards: 20,
      answeredCards: 20
    };
    navigator.clipboard.writeText(JSON.stringify(example, null, 2));
    showToast("JSON de exemplo copiado!");
  };

  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#020617] text-slate-200 font-sans">
        {toast && (
          <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold border border-white/20 animate-pop">
            {toast}
          </div>
        )}

        <Routes>
          <Route path="/" element={<Dashboard onOpenSettings={() => setTeacherConfig(p => ({ ...p, showSettings: true }))} />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/editor/:deckId" element={<EditorPage />} />
          <Route path="/training/:deckId" element={<TrainingPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/results/:deckId" element={<ResultsPage />} />
        </Routes>

        {/* Modal de Configurações do Professor (Webhook e Integrações) */}
        {teacherConfig.showSettings && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-pop">
            <div className="bg-slate-900 border border-white/10 p-10 rounded-[3rem] max-w-xl w-full shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Conectar Automação</h3>
                <button onClick={() => setTeacherConfig(p => ({...p, showSettings: false}))} className="text-slate-500 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>

              <div className="space-y-8">
                <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400 font-black text-xs">n8n</div>
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">n8n ou Make.com</h4>
                  </div>
                  <p className="text-indigo-300/70 text-xs leading-relaxed">
                    Crie um gatilho do tipo **Webhook (POST)** em sua ferramenta e cole a URL abaixo. 
                    O app enviará os dados do aluno automaticamente ao final de cada treino.
                  </p>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={teacherConfig.webhook} 
                      onChange={e => setTeacherConfig(p => ({...p, webhook: e.target.value}))} 
                      className="flex-1 bg-slate-950 border border-white/5 rounded-xl p-4 text-white outline-none focus:ring-1 focus:ring-indigo-500 text-sm" 
                      placeholder="https://sua-url-do-webhook.com"
                    />
                    <button 
                      onClick={handleTestWebhook} 
                      disabled={isTestingWebhook || !teacherConfig.webhook}
                      className="px-6 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 transition-all text-[10px] uppercase shadow-lg disabled:opacity-20"
                    >
                      {isTestingWebhook ? '...' : 'Testar'}
                    </button>
                  </div>
                  <button onClick={copyExampleJson} className="text-[9px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-2 transition-colors">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    Copiar JSON de Exemplo p/ n8n
                  </button>
                </div>

                <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 font-black text-xs">GS</div>
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">Google Sheets / Drive</h4>
                  </div>
                  <p className="text-emerald-300/70 text-xs leading-relaxed">
                    Para enviar direto para o Google sem n8n: Use o **Apps Script** na sua planilha, 
                    crie um `doPost(e)` e publique como "Aplicativo Web". Cole a URL gerada acima.
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">WhatsApp p/ Relatório Manual</label>
                  <input 
                    type="text" 
                    value={teacherConfig.phone} 
                    onChange={e => setTeacherConfig(p => ({...p, phone: e.target.value}))} 
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white outline-none focus:ring-1 focus:ring-indigo-500" 
                    placeholder="Ex: 5511999999999"
                  />
                  <p className="text-[9px] text-slate-600 mt-2">Número que receberá a mensagem quando o aluno clicar em "Compartilhar com Professor".</p>
                </div>

                <div className="pt-4 flex flex-col gap-3 border-t border-white/5 pt-8">
                  <button onClick={saveConfig} className="w-full py-4 bg-white text-black font-black rounded-xl uppercase text-xs shadow-xl active:scale-95 transition-all">Salvar Todas as Configurações</button>
                  <button onClick={() => setTeacherConfig(p => ({...p, showSettings: false}))} className="w-full text-slate-500 font-bold uppercase text-[9px] tracking-widest py-2">Cancelar</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
