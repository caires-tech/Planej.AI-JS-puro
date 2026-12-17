# 💰 Planej.ai — Planejamento Financeiro Inteligente

O **Planej.ai** é uma aplicação web de planejamento financeiro pessoal que ajuda você a calcular a viabilidade de suas metas financeiras e gera um diagnóstico personalizado utilizando Inteligência Artificial (**Google Gemini**).

> **Sobre a origem e refatoração deste projeto:**  
> A versão original deste projeto foi desenvolvida em **React + TypeScript + Vite** durante um bootcamp da **DIO (Digital Innovation One)** (que também está aqui no meu repositório). Esta versão foi totalmente reescrita e convertida para **HTML5, CSS3 e JavaScript puro (Vanilla JS)** com arquitetura 100% *client-side* (sem necessidade de servidor back-end ou etapas de build), permitindo hospedagem gratuita e nativa no **GitLab Pages** / **GitHub Pages**, além de implementar o modelo **BYOK (*Bring Your Own Key*)** para segurança das chaves de API.

---

## ✨ Funcionalidades

- **Simulação em 6 Etapas Intuitivas:** Coleta guiada de renda mensal bruta, custos fixos de vida, dívidas/parcelas, nome da meta, valor do objetivo e prazo desejado (em meses), com máscaras monetárias automáticas em Real (`R$`).
- **Cálculo Financeiro Automático:** Calcula o saldo mensal disponível (`Renda - Custos Fixos - Dívidas`), o esforço mensal necessário para o objetivo e o saldo remanescente.
- **Diagnóstico Inteligente com IA (Google Gemini):** Analisa o perfil financeiro com base nas informações fornecidas e retorna um plano estruturado contendo:
  - 🎯 **Viabilidade da Meta** (Viável no prazo, Ajuste necessário ou Inviável no prazo)
  - 💰 **Diagnóstico Financeiro** (análise do comprometimento do orçamento)
  - 📋 **Sugestões Práticas** para reorganização de gastos
  - 💡 **Ideias de Renda Extra** adaptadas à realidade brasileira
  - 🏦 **Sugestões de Investimento** alinhadas ao prazo da meta
  - 🚀 **Mensagem Final** motivacional e personalizada
- **Modelo BYOK (*Bring Your Own Key*):** Cada usuário utiliza sua própria chave gratuita da API do Google Gemini. A chave fica armazenada apenas localmente no navegador do próprio usuário (`localStorage` ou `sessionStorage`) e nunca trafega por servidores intermediários.
- **Histórico Local:** Salva automaticamente as simulações realizadas no navegador para consulta posterior sem gastar novas requisições de IA.
- **Tema Claro e Escuro (*Light/Dark Mode*):** Alternância fluida de tema com salvamento da preferência do usuário.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5 Semântico**
- **CSS3 Moderno** (CSS Variables para temas, Flexbox, CSS Grid e animações *skeleton*)
- **JavaScript (ES6+ Vanilla JS)** (Fetch API, Web Storage API, FileReader API)
- **Lucide Icons** (via CDN) & **Google Fonts (Inter)**
- **Google Gemini API** (`gemini-2.5-flash` / `gemini-flash-latest` / `gemini-2.0-flash` / `gemini-2.0-flash-lite` / `gemini-2.0-flash-lite`)
- **GitLab CI/CD** (`.gitlab-ci.yml` para deploy automático no GitLab Pages)

---

## 📂 Estrutura do Projeto

```text
planejai/
├── index.html          # Estrutura das telas (Formulário, Resultados, Histórico e Modal API Key)
├── style.css           # Estilos, responsividade, tema claro/escuro e animações
├── app.js              # Controle de navegação, máscaras de moeda, cálculos e armazenamento local
├── ai.js               # Construção do prompt, tratamento de JSON e integração com o Google Gemini
├── .gitlab-ci.yml      # Pipeline de publicação estática para GitLab Pages
├── README.md           # Documentação do projeto
└── assets/
    ├── favicon.svg     # Ícone da aplicação na aba do navegador
    ├── icons.svg       # Ícone da aplicação
    └── piggy-bank.png  # Ilustração principal da tela inicial
```

---

## 🚀 Como Usar

### 1. Executando localmente
Como o projeto não depende de Node.js, bundlers ou servidor back-end, basta clonar o repositório e abrir o arquivo `index.html` diretamente em qualquer navegador moderno (ou utilizar uma extensão como *Live Server* no VS Code).

### 2. Configurando sua chave gratuita da API do Google Gemini
Para habilitar os insights gerados por Inteligência Artificial:
1. Acesse o [Google AI Studio](https://aistudio.google.com/apikey) e gere sua chave gratuita.
2. No canto superior direito do **Planej.ai**, clique no botão **API Key**.
3. Cole sua chave (ou clique em **Carregar chave de arquivo (.txt)** para importar de um arquivo local).
4. Escolha se deseja salvar a chave no navegador para acessos futuros ou mantê-la apenas durante a sessão atual e clique em **Salvar e aplicar**.

---

## 🌐 Deploy Gratuito (GitLab Pages / GitHub Pages)

- **No GitLab Pages:** O repositório já inclui o arquivo `.gitlab-ci.yml` configurado. Ao fazer *push* na branch `main`, o pipeline publica automaticamente os arquivos estáticos.
- **No GitHub Pages:** Basta acessar **Settings > Pages** no repositório, selecionar a branch `main` e a pasta `/ (root)` como origem.

---

## 📄 Licença

Projeto desenvolvido para fins de estudo e portfólio pessoal, baseado no desafio prático da **DIO (Digital Innovation One)**.