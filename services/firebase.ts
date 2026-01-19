import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDoc, doc, updateDoc, deleteDoc, query, where, getDocs } from 'firebase/firestore';
import { Deck } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export const decksCollection = 'training_decks';
export const resultsCollection = 'training_results';

// Criar novo treinamento
export async function createDeck(deck: Deck): Promise<string> {
  try {
    // Remove o ID do deck antes de salvar (Firebase gera automaticamente)
    const { id, ...deckData } = deck;
    
    const docRef = await addDoc(collection(db, decksCollection), {
      ...deckData,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    
    console.log('✅ Deck criado com ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Erro ao criar deck:', error);
    throw error;
  }
}

// Buscar treinamento por ID
export async function getDeck(deckId: string): Promise<Deck | null> {
  try {
    console.log('🔍 Buscando deck com ID:', deckId);
    const docRef = doc(db, decksCollection, deckId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      console.log('✅ Deck encontrado:', docSnap.id);
      const data = docSnap.data();
      // Remove o campo 'id' interno se existir, para usar apenas o ID do documento
      const { id: _, ...deckData } = data;
      return { id: docSnap.id, ...deckData } as Deck;
    }
    
    console.log('❌ Deck não encontrado no Firebase');
    return null;
  } catch (error) {
    console.error('❌ Erro ao buscar deck:', error);
    return null;
  }
}

// Atualizar treinamento
export async function updateDeck(deckId: string, updates: Partial<Deck>): Promise<void> {
  try {
    const docRef = doc(db, decksCollection, deckId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Date.now()
    });
  } catch (error) {
    console.error('Erro ao atualizar deck:', error);
    throw error;
  }
}

// Deletar treinamento
export async function deleteDeck(deckId: string): Promise<void> {
  try {
    const docRef = doc(db, decksCollection, deckId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Erro ao deletar deck:', error);
    throw error;
  }
}

// Listar todos os treinamentos (opcional - para dashboard)
export async function listDecks(): Promise<Deck[]> {
  try {
    console.log('📋 Listando todos os decks do Firebase...');
    const q = query(collection(db, decksCollection));
    const querySnapshot = await getDocs(q);
    const decks = querySnapshot.docs.map(doc => {
      const data = doc.data();
      // Remove o campo 'id' interno se existir, para usar apenas o ID do documento
      const { id: _, ...deckData } = data;
      return { id: doc.id, ...deckData } as Deck;
    });
    console.log(`✅ ${decks.length} deck(s) encontrado(s):`, decks.map(d => ({ id: d.id, name: d.name })));
    return decks;
  } catch (error) {
    console.error('❌ Erro ao listar decks:', error);
    return [];
  }
}

// Salvar resultado do aluno
export async function saveAttempt(attempt: any): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, resultsCollection), {
      ...attempt,
      savedAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    console.error('Erro ao salvar resultado:', error);
    throw error;
  }
}

// Buscar resultados de um treinamento
export async function getAttemptsByDeck(deckId: string): Promise<any[]> {
  try {
    const q = query(
      collection(db, resultsCollection), 
      where('deckId', '==', deckId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Erro ao buscar resultados:', error);
    return [];
  }
}

// Buscar todos os resultados
export async function getAllAttempts(): Promise<any[]> {
  try {
    const q = query(collection(db, resultsCollection));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Erro ao listar resultados:', error);
    return [];
  }
}
