
import { Deck, Flashcard } from '../types';

/**
 * DECK 1: INTRODUÇÃO À IA E BIG DATA (80 QUESTÕES)
 */
const iaCsvContent = `Qual é a definição de Inteligência Artificial (IA) no contexto geral?,"É o conceito amplo de sistemas ou máquinas que imitam a inteligência humana para realizar tarefas, aprender ou tomar decisões."
O que caracteriza o Machine Learning (ML) dentro do campo da IA?,É uma subárea focada em ensinar máquinas a aprenderem com dados sem serem programadas diretamente para cada tarefa específica.
Como o Deep Learning se diferencia do Machine Learning tradicional?,"Ele utiliza redes neurais complexas inspiradas no cérebro humano para lidar com tarefas sofisticadas, como reconhecimento facial."
No que consiste a técnica de 'Feature Engineering' no Machine Learning tradicional?,É o processo manual de fornecer ao algoritmo as características mais relevantes de um dado para que ele possa aprender.
Qual é a vantagem do Deep Learning em relação à extração de características (features)?,"O Deep Learning é capaz de aprender as características relevantes dos dados sozinho, sem intervenção humana."
Termo: Dados Estruturados,"Informações organizadas em tabelas com linhas e colunas seguindo um modelo rígido, como bancos de dados relacionais."
Dê um exemplo prático de Dados Estruturados.,Planilhas de Excel contendo registros de vendas ou históricos de compras de clientes.
O que define Dados Não Estruturados?,"Informações que não seguem um formato ou modelo específico, sendo mais complexas de processar, como textos livres e vídeos."
Dê um exemplo prático de Dados Não Estruturados.,"Postagens em mídias sociais, áudios de podcasts ou imagens postadas na internet."
O que são Dados Semi Estruturados?,"Dados que não se encaixam em tabelas rígidas, mas possuem marcadores ou tags para organização, como arquivos JSON e XML."
Dê um exemplo de Dados Semi Estruturados.,"E-mails, que possuem uma estrutura básica (remetente/data), mas o corpo da mensagem é texto livre."
O que caracteriza as Séries de Dados Temporais?,Conjuntos de pontos de dados coletados em intervalos regulares e organizados sequencialmente em função do tempo.
Dê um exemplo prático de Séries de Dados Temporais.,Cotações de ações registradas minuto a minuto ou medidas meteorológicas horárias.
"No conceito de Big Data, a que se refere o 'V' de Volume?","À imensa quantidade de dados gerados exponencialmente por transações on-line, mídias sociais e dispositivos IoT."
"No conceito de Big Data, a que se refere o 'V' de Velocidade?",À rapidez com que os dados são gerados e precisam ser processados em um mundo conectado.
"No conceito de Big Data, a que se refere o 'V' de Variedade?","À diversidade de tipos de dados disponíveis, incluindo formatos estruturados, não estruturados e semi estruturados."
"No conceito de Big Data, a que se refere o 'V' de Veracidade?","À qualidade, precisão e confiabilidade dos dados para evitar conclusões errôneas."
"No conceito de Big Data, a que se refere o 'V' de Valor?",À capacidade de transformar dados brutos em insights significativos para decisões estratégicas de negócios.
Quem é Doug Cutting no contexto da tecnologia de dados?,É o criador do Lucene e um dos principais desenvolvedores do Apache Hadoop.
O que é o Apache Lucene?,"Uma biblioteca de código aberto para busca e análise de texto, essencial em sistemas como Elasticsearch."
Como o Apache Lucene utiliza o 'índice invertido'?,"Ele mapeia cada token (termo) para a lista de documentos em que ocorre, permitindo buscas rápidas."
Qual é a função do Apache Hadoop?,É um framework que permite o processamento distribuído de grandes conjuntos de dados em clusters de computadores.
O que é o Hadoop Distributed File System (HDFS)?,Um sistema de arquivos que divide e distribui blocos de dados em vários nós de um cluster para armazenamento.
Qual é a finalidade do modelo de programação MapReduce no Hadoop?,Dividir tarefas de processamento em duas fases (Map e Reduce) para execução paralela e distribuída.
"Na fase 'Reduce' do MapReduce, o que ocorre com os dados?",Os pares chave-valor intermediários são agregados para produzir o resultado final consolidado.
O que significa a sigla CRISP-DM?,"Cross-Industry Standard Process for Data Mining, um modelo de processo para projetos de mineração de dados."
Qual é o foco da fase 'Entendimento do Negócio' no CRISP-DM?,Compreender os objetivos do projeto do ponto de vista do negócio e definir o problema de mineração de dados.
O que ocorre na fase 'Preparação dos Dados' do CRISP-DM?,"Os dados são limpos e transformados, incluindo a seleção de tabelas e atributos para modelagem."
Qual é o objetivo da fase de 'Avaliação' no CRISP-DM?,Garantir que os modelos construídos atendam aos critérios de sucesso e objetivos definidos pelo negócio.
"No processo de limpeza de dados, qual é o objetivo da 'Deduplicação'?",Identificar e eliminar registros que são iguais ou similares para evitar erros em contagens e análises.
O que são 'Outliers' (dados discrepantes) na limpeza de dados?,Valores que se desviam significativamente do padrão esperado em um conjunto de dados.
Qual é a função da 'Codificação One-Hot' na preparação de dados?,"Transformar variáveis categóricas em colunas binárias (1 para presença, 0 para ausência) para uso em algoritmos."
Como o Desvio Padrão auxilia no Machine Learning?,"Indica a variabilidade dos dados em relação à média, ajudando a avaliar consistência e detectar anomalias."
O que a Distribuição Normal (Gaussiana) descreve em um conjunto de dados?,Como os valores tendem a se agrupar de forma simétrica em torno da média.
Qual é a fórmula fundamental do Teorema de Bayes para probabilidades condicionais?,P(A|B) = [P(B|A) * P(A)] / P(B)
O que a Correlação mede entre duas variáveis?,"O grau de relação, indicando a força e a direção da dependência entre elas."
Qual é a finalidade da 'Extração de Recursos' (Feature Extraction)?,Identificar e selecionar as características mais informativas de um conjunto de dados para facilitar a análise.
Por que a 'Escolha do Modelo' é uma etapa crucial no treinamento de Machine Learning?,"Diferentes modelos têm desempenhos variados dependendo da tarefa, como identificação de padrões ou previsões futuras."
O que é a 'Sintonia Fina' (Fine-tuning) de um modelo de ML?,O ajuste de parâmetros e regras do modelo após testes iniciais para melhorar seu desempenho e precisão.
Definição: Aprendizado Supervisionado,Processo onde o algoritmo é treinado com exemplos de entrada e suas respectivas saídas corretas desejadas.
Dê um exemplo de uso do Aprendizado Supervisionado na área da saúde.,Análise de imagens de raios-X para identificar sinais de tumores com base em diagnósticos prévios.
Definição: Aprendizado Não Supervisionado,Método onde o sistema identifica padrões e organiza dados 'cruas' sem orientação externa ou róbulos pré-definidos.
Qual é uma aplicação comum do Aprendizado Não Supervisionado no marketing?,Segmentação de clientes com comportamentos semelhantes para campanhas personalizadas.
Como funciona o Aprendizado por Reforço?,"O sistema aprende por tentativa e erro, sendo recompensado por ações corretas e penalizado por incorretas."
Dê um exemplo de aplicação para o Aprendizado por Reforço.,Treinamento de robôs autônomos para navegar em ambientes desafiadores ou vencer jogos complexos.
O que caracteriza o Aprendizado Semissupervisionado?,O treinamento utiliza um grande conjunto de dados onde apenas uma pequena parte está rotulada.
Por que o classificador Naive Bayes é chamado de 'ingênuo'?,"Porque assume que todos os atributos dos dados são independentes entre si, o que simplifica o cálculo."
Qual é uma vantagem do algoritmo Naive Bayes?,"É rápido, fácil de implementar e funciona bem mesmo com volumes pequenos de dados."
Como o classificador K-Nearest Neighbor (K-NN) toma decisões?,Identifica as observações mais próximas (vizinhos) e atribui a classe mais comum entre elas à nova amostra.
Qual é the principal desafio na escolha do parâmetro 'K' no K-NN?,"Um 'K' muito pequeno pode ser sensível a ruído, enquanto um 'K' muito grande pode suavizar demais as fronteiras de classe."
Qual é o objetivo da Regressão Linear?,Encontrar a melhor linha reta que modela a relação entre uma variável dependente e uma ou mais variáveis independentes.
"Na equação da regressão linear y = mx + b, o que representa o coeficiente 'm'?","A inclinação da reta, indicando a força e a direção da relação entre as variáveis."
Como funciona o modelo de Árvore de Decisão?,"Divide os dados em conjuntos menores com base em critérios de decisão em cascata, da raiz até os nós folha."
O que representam os 'nós folha' in uma Árvore de Decisão?,Os grupos finais onde as previsões ou diagnósticos são realizados.
O que é o 'Overfitting' no contexto de Árvores de Decisão?,Quando a árvore se torna excessivamente complexa e captura o ruído dos dados em vez do padrão geral.
Qual é o princípio central da Modelagem por Agrupamento (Clustering)?,Pontos dentro de um mesmo grupo devem ser mais semelhantes entre si do que pontos em grupos differentes.
Como opera o algoritmo K-means de agrupamento?,Atribui pontos aos centros de clusters (centróides) mais próximos e recalcula esses centros iterativamente.
O que a empresa Stitch Fix utiliza para personalizar a experiência de moda?,Combina algoritmos de IA que analisam dados do cliente com a curadoria final de estilistas humanos.
Como o Machine Learning contribui para a criação de 'bolhas de realidade' nas redes sociais?,"Ao entregar conteúdos baseados nas predisposições do usuário, a máquina limita a exposição a perspectivas diferentes."
Qual é a função do componente 'Analyzer' no Apache Lucene?,"Limpar, normalizar e dividir o texto em componentes menores chamados tokens durante a indexação."
"No CRISP-DM, o que caracteriza a fase de 'Implantação'?","Aplicar o modelo final para resolver o problema de negócio, seja via relatórios ou processos automatizados."
O que é 'Fusão' no contexto de preparação de dados?,A combinação de dados provenientes de diferentes fontes para criar um conjunto de dados coeso e único.
Qual é a principal característica do aprendizado 'preguiçoso' (lazy learning) no K-NN?,"Quase toda a computação é realizada no momento da classificação, sem uma fase de treinamento explita e pesada."
"Na regressão linear, o que se assume sobre a distribuição dos erros?",Assume-se que as diferenças entre os pontos de dados e a linha de regressão seguem uma distribuição normal.
Qual critério é comumente usado para escolher a divisão de um nó em uma Árvore de Decisão?,"Métricas como Ganho de Informação, Índice Gini ou Redução da Variância."
O que o algoritmo DBSCAN utiliza para encontrar clusters?,Baseia-se na densidade de pontos para identificar grupos de formas arbitrárias.
Qual é a importância do 'Feedback Contínuo' no modelo da Stitch Fix?,Permite refinar os algoritmos constantemente com base nas escolhas e comentários reais dos clientes.
Como o YouTube utiliza Machine Learning de forma prática?,Aprendendo quais vídeos o usuário gosta para sugerir conteúdos semelhantes automaticamente.
O que diferencia um 'Data Lake' construído com Hadoop?,Ele armazena grandes volumes de dados brutos em seu formato nativo para análise posterior.
"Na limpeza de dados, o que é a 'Tabela de Conversão'?","Um mapeamento que converte valores brutos em valores padronizados, como códigos de produtos em nomes."
Qual é o impacto da 'Ingenuidade' do Naive Bayes em diagnósticos médicos complexos?,Pode levar a conclusões imprecisas se os sintomas estiverem fortemente correlacionados entre si.
O que é 'Ranking de Resultados' no Apache Lucene?,Classificação de documentos por relevância usando fatores como a frequência do termo e a importância inversa do termo.
"No Hadoop, por que ocorre a 'Replicação de Dados'?","Para garantir confiabilidade; se um nó falhar, os dados ainda podem ser acessados em outras réplicas no cluster."
O que define a etapa de 'Entendimento dos Dados' no CRISP-DM?,Coleta inicial e familiarização com os dados para identificar problemas de qualidade e insights precoces.
Qual técnica é usada para reduzir a complexidade da árvore de decisão e evitar overfitting?,"A poda da árvore (pruning), que mantém o modelo em um tamanho razoável."
Como o aprendizado não supervisionado pode auxiliar na biologia?,Agrupando dados genéticos complexos para revelar padrões biológicos sem categorias pré-existentes.
Qual é a relação entre a área quadrada e o preço em um exemplo de regressão linear positiva?,"À medida que a área quadrada aumenta, o preço de venda da casa tende a aumentar proporcionalmente."
"No aprendizado supervisionado, o que faz o papel do 'professor'?",O conjunto de dados de treinamento contendo as respostas corretas.
Por que o Hadoop é considerado econômico para Big Data?,Porque permite processar volumes massivos de dados usando hardware comum em escala distribuída.
Qual é o foco da fase 'Map' no processamento de texto para contagem de palavras?,"Processar documentos em paralelo, dividindo-os em palavras e emitindo pares de chave-valor (palavra, 1)."`;

/**
 * DECK 2: MARKETING DE INFLUÊNCIA
 */
const mktCsvContent = `O que é marketing de influência?,"Marketing de influência é a estratégia de usar criadores de conteúdo para promover marcas, produtos ou serviços, aproveitando a confiança que eles têm com sua audiência."
Por que microinfluenciadores são importantes em campanhas de marketing de influência?,"Porque possuem alto engajamento, nichos bem definidos e maior credibilidade, gerando mais conversão do que grandes influenciadores genéricos."
Como medir o sucesso de uma campanha de marketing de influência?,"Utilizando métricas como engajamento, alcance qualificado, cliques, conversões, cupons rastreáveis e links UTM para calcular o ROI."
Qual a diferença entre influenciador e criador de conteúdo?,"O influenciador impacta decisões de compra, enquanto o criador de conteúdo foca na produção de valor, educação ou entretenimento; muitas vezes a mesma pessoa exerce ambos os papéis."
Quais são os principais riscos do marketing de influência?,"Falta de alinhamento com a marca, seguidores falsos, baixa credibilidade, métricas infladas e ausência de rastreabilidade de resultados."`;

export function parseCSV(csv: string): Flashcard[] {
  const lines = csv.split('\n');
  const cards: Flashcard[] = [];
  
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    
    let parts: string[] = [];
    let currentPart = '';
    let insideQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        parts.push(currentPart.trim().replace(/^"|"$/g, ''));
        currentPart = '';
      } else {
        currentPart += char;
      }
    }
    parts.push(currentPart.trim().replace(/^"|"$/g, ''));

    if (parts.length >= 2) {
      const card: Flashcard = {
        id: `card-${index}`,
        question: parts[0],
        answer: parts[1]
      };
      
      if (parts[2] && parts[2].includes('|')) {
        card.options = parts[2].split('|').map(opt => opt.trim());
      }
      
      cards.push(card);
    }
  });
  
  return cards;
}

export const initialDeck: Deck = {
  id: 'default-ia',
  name: 'Introdução à IA e Big Data',
  cards: parseCSV(iaCsvContent),
  createdAt: Date.now(),
  durationMinutes: 15
};

export const marketingDeck: Deck = {
  id: 'mkt-campanha',
  name: 'Marketing de Influência',
  cards: parseCSV(mktCsvContent),
  createdAt: Date.now(),
  durationMinutes: 10
};
