<div align="center">
  <img src="assets/piggy-bank.png" alt="Planej.ai Logo" width="80" />
  <h1>Planej.ai — Planejamento Financeiro Inteligente</h1>
  <p>
    Aplicação web 100% <em>client-side</em> para simular metas financeiras, acompanhar seu orçamento e receber diagnósticos personalizados com Inteligência Artificial (<strong>Google Gemini</strong>).
  </p>

  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
    <img src="https://img.shields.io/badge/Google%20Gemini-AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
    <img src="https://img.shields.io/badge/BYOK-Client--Side-22c55e?style=for-the-badge" alt="BYOK" />
  </p>
</div>

---

## 📖 Sobre o Projeto

O **Planej.ai** é um assistente de planejamento financeiro pessoal que ajuda você a entender, de forma visual e direta, se um objetivo financeiro cabe no seu bolso e no prazo desejado, além de permitir conversar com a IA para tirar dúvidas específicas sobre a própria simulação.

> **Origem e refatoração:**  
> A versão original foi desenvolvida em **React + TypeScript + Vite** durante um bootcamp da **DIO (Digital Innovation One)**. Esta versão foi totalmente reescrita em **HTML5, CSS3 e JavaScript puro (Vanilla JS)** com arquitetura 100% *client-side* (sem back-end e sem etapas de build), ideal para hospedagem gratuita no **GitHub Pages** ou **GitLab Pages**, adotando o modelo **BYOK (*Bring Your Own Key*)** para segurança das chaves de API.

---

## 📸 Demonstração

### Tela de Resultados & Chat Contextual (Modo Escuro)
<p align="center">
  <img src="assets/print2.JPG" alt="Tela de resultados com insight da IA e chat contextual" width="100%" />
</p>

### Formulário em 6 Etapas — Modo Escuro e Modo Claro
| Modo Escuro | Modo Claro |
| :---: | :---: |
| <img src="assets/print1.JPG" alt="Formulário passo 1 no modo escuro" width="100%" /> | <img src="assets/print4.JPG" alt="Formulário passo 1 no modo claro" width="100%" /> |

### Histórico de Simulações — Modo Escuro e Modo Claro
| Modo Escuro | Modo Claro |
| :---: | :---: |
| <img src="assets/print3.JPG" alt="Histórico de simulações no modo escuro" width="100%" /> | <img src="assets/print5.JPG" alt="Histórico de simulações no modo claro" width="100%" /> |

### Configuração de API Key (BYOK)
<p align="center">
  <img src="assets/print6.JPG" alt="Modal de configuração da API Key do Gemini" width="85%" />
</p>

---

## ✨ Funcionalidades

- **Simulação Guiada em 6 Etapas:** Coleta intuitiva de renda mensal bruta, custos fixos de vida, dívidas/parcelas, nome da meta, valor do objetivo e prazo desejado (em meses), com máscaras monetárias automáticas em Real (`R$`) e seletor numérico customizado no tema da interface.
- **Cálculo Financeiro Automático:** Calcula instantaneamente o saldo mensal disponível (`Renda - Custos Fixos - Dívidas`), o valor mensal necessário para atingir a meta e a folga ou déficit no orçamento.
- **Indicador de Status em Tempo Real:** Durante o carregamento da análise, o cabeçalho do insight exibe um *spinner* animado e mensagens dinâmicas informando exatamente o que o sistema está executando (ex.: *Iniciando análise...*, *Executando cálculos financeiros...*, *Acionando API de IA...* ou *Alternando para modelo de fallback...*).
- **Diagnóstico Inteligente com IA (Google Gemini):** Analisa o perfil financeiro e retorna um plano estruturado com:
  - 🎯 **Viabilidade da Meta** (*Meta viável no prazo*, *Ajuste necessário* ou *Meta inviável no prazo*)
  - 💰 **Diagnóstico Financeiro** (análise do comprometimento da renda)
  - 📋 **Sugestões Práticas** para reorganização de gastos
  - 💡 **Ideias de Renda Extra** adaptadas à realidade brasileira
  - 🏦 **Sugestões de Investimento** alinhadas ao prazo do objetivo
  - 🚀 **Mensagem Final** personalizada
- **Chat Contextual sobre a Simulação:** Tire dúvidas adicionais diretamente na tela de resultados. A IA conhece os dados da sua simulação e mantém o histórico da conversa salvo localmente por simulação.
- **Segurança, Escopo Estrito e Resiliência:**
  - Prompt com regras rígidas de escopo financeiro e proteção contra *prompt injection*.
  - *Fallback* automático entre modelos Gemini (`gemini-3.5-flash-lite`, `gemini-3.8-flash` e `gemini-flash-latest`) em caso de erro de cota (`429`) ou alta demanda (`503`).
  - Mensagens de erro amigáveis e claras para o usuário.
- **Modelo BYOK (*Bring Your Own Key*):** Cada usuário utiliza sua própria chave gratuita da API do Google Gemini. A chave fica salva apenas localmente no navegador (`localStorage` ou `sessionStorage`) e nunca passa por servidores intermediários.
- **Histórico Local:** Armazena automaticamente todas as simulações e suas conversas de chat no `localStorage`, permitindo reabrir qualquer plano sem gastar novas requisições.
- **Interface Limpa e Responsiva:** Tema claro e escuro com persistência da preferência do usuário, ícones SVG nativos sem dependências externas de CDN, layout compacto sem rolagem desnecessária e barras de rolagem estilizadas.

---

## 🛠️ Tecnologias e Arquitetura

- **HTML5 Semântico** — Estrutura de views (`Formulário`, `Resultados`, `Histórico`) e modal de configuração de chave.
- **CSS3 Moderno** — Design system com CSS Variables, Flexbox, CSS Grid, animações de *skeleton loading*, *spinner* e indicador de status em tempo real, responsividade e estilização customizada de scrollbars e controles numéricos.
- **JavaScript (ES6+ Vanilla JS)** — Zero dependências externas ou bundlers. Utiliza Fetch API, `AbortController` (timeouts), Web Storage API, FileReader API (importação de chave via `.txt`) e callbacks de status (`onStatus`) para feedback em tempo real na interface.
- **SVGs Nativos** — Ícones embutidos diretamente na aplicação (sem chamadas externas que gerem erros de rede).
- **Google Gemini API** — Geração estruturada em JSON e respostas conversacionais com fallback automático de modelos.

---

## 📂 Estrutura do Projeto

```text
planejai/
├── index.html          # Estrutura das telas (Formulário, Resultados, Histórico e Modal API Key)
├── style.css           # Estilos, temas claro/escuro, responsividade e componentes customizados
├── app.js              # Navegação, máscaras, cálculos, chat contextual e persistência local
├── ai.js               # Prompts seguros, fallback de modelos e integração com o Google Gemini
├── .gitlab-ci.yml      # Pipeline de publicação estática para GitLab Pages
├── README.md           # Documentação do projeto
└── assets/
    ├── favicon.svg     # Ícone da aplicação na aba do navegador
    ├── icons.svg       # Recursos vetoriais
    ├── piggy-bank.png  # Ilustração principal da tela inicial
    ├── print1.JPG      # Formulário — Modo Escuro
    ├── print2.JPG      # Resultados & Chat — Modo Escuro
    ├── print3.JPG      # Histórico — Modo Escuro
    ├── print4.JPG      # Formulário — Modo Claro
    ├── print5.JPG      # Histórico — Modo Claro
    └── print6.JPG      # Modal de Configuração da API Key
```

---

## 🚀 Como Usar

### 1. Executando localmente
Como o projeto não depende de Node.js, bundlers ou servidor back-end:
1. Clone este repositório:
   ```bash
   git clone https://github.com/caires-tech/Planej.AI-JS-puro.git
   ```
2. Abra o arquivo `index.html` diretamente no navegador (ou use a extensão *Live Server* no VS Code).

### 2. Configurando sua chave gratuita da API do Google Gemini
1. Acesse o [Google AI Studio](https://aistudio.google.com/apikey) e gere sua chave gratuita.
2. No canto superior direito do **Planej.ai**, clique em **API Key**.
3. Cole sua chave (ou clique em **Carregar chave de arquivo (.txt)** para importar de um arquivo local).
4. Escolha entre salvar no navegador (`localStorage`) ou apenas na sessão atual (`sessionStorage`) e clique em **Salvar e aplicar**.

---

## 🌐 Deploy Gratuito

- **GitHub Pages:** Acesse **Settings > Pages**, selecione a branch `main` e a pasta `/ (root)` como origem.
- **GitLab Pages:** O repositório já inclui o arquivo `.gitlab-ci.yml` configurado para publicação automática ao fazer *push* na branch `main`.

---

## 📄 Licença

Projeto desenvolvido para fins de estudo e portfólio pessoal, baseado no desafio prático da **DIO (Digital Innovation One)**.