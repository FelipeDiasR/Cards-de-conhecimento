
export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  options?: string[]; // Novo campo para questões de múltipla escolha
}

export interface Attempt {
  id: string;
  deckId: string;
  deckName: string;
  studentName: string;
  studentPhone: string;
  finalScore: number;
  completedAt: number;
  totalCards: number;
  answeredCards: number;
}

export interface Deck {
  id: string;
  name: string;
  cards: Flashcard[];
  createdAt: number;
  durationMinutes: number;
}

export type ViewMode = 'dashboard' | 'training' | 'editor' | 'results';
