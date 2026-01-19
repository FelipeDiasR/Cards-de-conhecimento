<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🎓 Flashcards - Plataforma de Treinamento com IA

Plataforma moderna de flashcards com IA integrada, sistema de rotas e armazenamento na nuvem via Firebase.

## ✨ Funcionalidades

- 🎯 **Criação de Treinamentos**: Upload de CSV com perguntas e respostas
- 🔗 **Compartilhamento**: Links diretos para compartilhar treinos
- ⏱️ **Cronômetro**: Treinos com tempo configurável (5-60 min)
- 🤖 **IA Integrada**: Explicações e correções com Google Gemini
- 📊 **Dashboard**: Acompanhamento de resultados
- 🔔 **Webhooks**: Integração com n8n, Make, Google Sheets
- ☁️ **Firebase**: Dados na nuvem para compartilhamento real
- 📱 **Responsivo**: Funciona em desktop e mobile

## 🚀 Quick Start

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Copie e preencha o arquivo `.env.local`:

```env
# Google Gemini API
API_KEY=sua-chave-gemini

# Firebase Configuration
VITE_FIREBASE_API_KEY=sua-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto-id
VITE_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=seu-sender-id
VITE_FIREBASE_APP_ID=seu-app-id
```

📖 **Guia completo**: Veja [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

### 3. Rodar Localmente

```bash
npm run dev
```

Acesse: `http://localhost:5173`

## 📁 Estrutura do Projeto

```
Cards-de-conhecimento/
├── pages/
│   ├── Dashboard.tsx       # Lista de treinamentos
│   ├── EditorPage.tsx      # Criar/editar treinos
│   └── TrainingPage.tsx    # Executar treino
├── services/
│   ├── firebase.ts         # Integração Firebase
│   └── gemini.ts          # IA do Gemini
├── components/
│   ├── DeckManager.tsx     # Editor de treinos
│   └── FlashcardPlayer.tsx # Player de cards
├── data/
│   └── initialData.ts      # Dados iniciais
└── App.tsx                 # Router principal
```

## 🎯 Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Dashboard principal |
| `/editor` | Criar novo treinamento |
| `/editor/:deckId` | Editar treinamento |
| `/training/:deckId` | Página de treinamento |

## 📝 Formato do CSV

### Perguntas Abertas
```csv
"Pergunta aqui","Resposta aqui"
```

### Múltipla Escolha
```csv
"Pergunta aqui","Resposta correta","Opção A|Opção B|Opção C|Opção D"
```

## 🔧 Configuração de Webhook

1. Acesse Dashboard → Ícone de Engrenagem
2. Cole a URL do webhook (n8n, Make, Zapier)
3. Teste a conexão
4. Salve

**Dados enviados:**
```json
{
  "id": "att-12345",
  "deckName": "Nome do Treino",
  "studentName": "João Silva",
  "studentPhone": "5511999999999",
  "finalScore": 0.85,
  "completedAt": 1715000000000,
  "totalCards": 20,
  "answeredCards": 20
}
```

## 📚 Documentação

- 📖 [GUIA_RAPIDO.md](./GUIA_RAPIDO.md) - Guia de uso completo
- 🔥 [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) - Configuração do Firebase
- 📝 [CHANGELOG.md](./CHANGELOG.md) - Mudanças e melhorias

## 🛠️ Tecnologias

- **React 19** + TypeScript
- **Vite** - Build tool
- **React Router** - Navegação
- **Firebase Firestore** - Banco de dados
- **Google Gemini AI** - Inteligência artificial
- **Tailwind CSS** - Estilização

## 🎨 Melhorias Implementadas

### ✅ Sistema de Rotas
- URLs limpas e profissionais
- Navegação isolada por página
- Histórico do navegador funcional

### ✅ Firebase Integration
- Dados na nuvem
- Compartilhamento real entre usuários
- Backup automático no localStorage

### ✅ Arquitetura Modular
- Páginas separadas e independentes
- Serviços reutilizáveis
- Código organizado e escalável

## 🚀 Deploy

### Firebase Hosting

```bash
npm run build
firebase deploy
```

### Vercel / Netlify

1. Conecte o repositório
2. Configure as variáveis de ambiente
3. Deploy automático

## 📊 Casos de Uso

- 🎓 **Educação**: Professores criando quizzes para alunos
- 🏢 **Corporativo**: Treinamentos e onboarding
- 📱 **Marketing**: Quizzes para engajamento e lead generation
- 🎯 **Certificações**: Preparação para provas

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se livre para abrir issues e pull requests.

## 📄 Licença

Este projeto está sob a licença MIT.

---

**Desenvolvido com ❤️ usando React + Firebase + IA**
