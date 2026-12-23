/* ==========================================================================
   CONTROLADOR PRINCIPAL DA APLICAÇÃO (Vanilla JS)
   Responsável por:
   - Gerenciar a navegação SPA entre as 3 telas (Formulário, Resultados, Histórico)
   - Controlar o tema claro/escuro com persistência no localStorage
   - Gerenciar a chave da API do Google Gemini (BYOK) via modal ou arquivo .txt
   - Aplicar máscaras de moeda (BRL) e validações no formulário de 6 etapas
   - Salvar, atualizar e excluir simulações no localStorage
   - Renderizar o diagnóstico JSON retornado pela IA e o chat contextual
   ========================================================================== */

// Aguarda o carregamento completo do DOM antes de buscar elementos ou anexar eventos
document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     0. CHAVES DE ARMAZENAMENTO (localStorage / sessionStorage)
     Centraliza os nomes das chaves para evitar erros de digitação pelo código.
     ------------------------------------------------------------------------ */
  const STORAGE_SIMULATIONS_KEY = 'simulation-data';
  const STORAGE_THEME_KEY = 'planejai-theme';
  const STORAGE_API_KEY = 'planejai-gemini-api-key';

  /* ------------------------------------------------------------------------
     DEFINIÇÃO DAS 6 ETAPAS DO FORMULÁRIO
     Cada objeto configura dinamicamente o ícone, título, pergunta, máscara,
     prefixo/sufixo e validação exibidos no card da Tela 1.
     ------------------------------------------------------------------------ */
  const FORM_STEPS = [
    {
      id: 'income',
      icon: 'piggy-bank',
      title: 'Renda mensal bruta',
      question:
        'Quanto é depositado na sua conta todo mês (somando todas as fontes)?',
      placeholder: 'ex: 5.000,00',
      prefix: 'R$',
      suffix: null,
      maxLength: 12,
      type: 'currency',
    },
    {
      id: 'expenses',
      icon: 'credit-card',
      title: 'Custos fixos de vida',
      question:
        'Quanto você gasta mensalmente com custos fixos (aluguel, contas, etc)?',
      placeholder: 'ex: 2.000,00',
      prefix: 'R$',
      suffix: null,
      maxLength: 12,
      type: 'currency',
    },
    {
      id: 'debts',
      icon: 'landmark',
      title: 'Dívidas / parcelas',
      question:
        'Você tem algum valor comprometido com parcelas ou empréstimos mensalmente?',
      placeholder: 'ex: 500,00',
      prefix: 'R$',
      suffix: null,
      maxLength: 12,
      type: 'currency',
    },
    {
      id: 'goalName',
      icon: 'goal',
      title: 'Nome da meta',
      question: 'Qual o objetivo que você deseja alcançar?',
      placeholder: 'ex: Viagem para o Japão',
      prefix: null,
      suffix: null,
      maxLength: 50,
      type: 'text',
    },
    {
      id: 'goalAmount',
      icon: 'wallet',
      title: 'Custo da meta',
      question: 'Quanto custa realizar esse sonho?',
      placeholder: 'ex: 15.000,00',
      prefix: 'R$',
      suffix: null,
      maxLength: 12,
      type: 'currency',
    },
    {
      id: 'goalDeadline',
      icon: 'calendar-clock',
      title: 'Prazo desejado',
      question: 'Em quantos meses você planeja atingir esse objetivo?',
      placeholder: 'ex: 12',
      prefix: null,
      suffix: 'meses',
      maxLength: 3,
      type: 'number',
      submitLabel: 'Gerar simulação ✨',
    },
  ];

  // Dicionário de ícones SVG inline (evita depender de carregamento externo para os ícones principais)
  const STEP_ICONS_SVG = {
    'piggy-bank': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/></svg>`,
    'credit-card': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
    'landmark': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`,
    'goal': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13V2l8 4-8 4"/><path d="M20.561 10.222a9 9 0 1 1-12.55-5.29"/><path d="M8.002 9.997a5 5 0 1 0 8.9 2.02"/></svg>`,
    'wallet': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    'calendar-clock': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/></svg>`,
    'trash-2': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
  };

  /* ------------------------------------------------------------------------
     ESTADO EM MEMÓRIA E REFERÊNCIAS DO DOM
     ------------------------------------------------------------------------ */
  let currentStepIndex = 0;      // Índice da etapa atual (0 a 5)
  let formData = {};             // Respostas coletadas durante o preenchimento
  let activeSimulationId = null; // ID da simulação aberta na Tela 2

  // Elementos e histórico em memória do chat contextual
  const aiChatContainer = document.getElementById('aiChatContainer');
  const aiChatMessages = document.getElementById('aiChatMessages');
  const aiChatForm = document.getElementById('aiChatForm');
  const aiChatInput = document.getElementById('aiChatInput');
  const btnSendChat = document.getElementById('btnSendChat');
  let currentChatHistory = [];

  // Containers principais (as 3 telas da aplicação)
  const viewForm = document.getElementById('viewForm');
  const viewResults = document.getElementById('viewResults');
  const viewHistory = document.getElementById('viewHistory');

  // Elementos dinâmicos do formulário em etapas
  const progressLabel = document.getElementById('progressLabel');
  const progressFill = document.getElementById('progressFill');
  const stepIconBox = document.getElementById('stepIconBox');
  const stepTitle = document.getElementById('stepTitle');
  const stepQuestion = document.getElementById('stepQuestion');
  const stepForm = document.getElementById('stepForm');
  const stepInput = document.getElementById('stepInput');
  const inputPrefix = document.getElementById('inputPrefix');
  const prefixDivider = document.getElementById('prefixDivider');
  const inputSuffix = document.getElementById('inputSuffix');
  const numberStepper = document.getElementById('numberStepper');
  const suffixDivider = document.getElementById('suffixDivider');
  const btnStepBack = document.getElementById('btnStepBack');
  const btnStepNext = document.getElementById('btnStepNext');
  const btnNextLabel = document.getElementById('btnNextLabel');
  const btnNextIcon = document.getElementById('btnNextIcon');

  /**
   * Aciona a biblioteca Lucide (se estiver carregada) para transformar
   * tags <i data-lucide="..."> em ícones SVG.
   */
  function refreshIcons() {
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Substitui tags <i data-lucide="..."> cujos ícones existam em STEP_ICONS_SVG
   * diretamente pelo SVG inline correspondente.
   */
  function renderStaticIcons() {
    document.querySelectorAll('i[data-lucide]').forEach((el) => {
      const iconName = el.getAttribute('data-lucide');
      const svg = STEP_ICONS_SVG[iconName];
      if (!svg) return;

      el.innerHTML = svg;
      el.removeAttribute('data-lucide');

      const svgEl = el.querySelector('svg');
      if (svgEl) {
        svgEl.setAttribute('width', '16');
        svgEl.setAttribute('height', '16');
        svgEl.setAttribute('stroke', 'currentColor');
      }
    });
  }

  // ========================================================================
  // 1. GERENCIAMENTO DE TEMA (Claro / Escuro)
  // ========================================================================

  /**
   * Aplica o tema no atributo data-theme do <html>, salva a escolha no
   * localStorage e atualiza o ícone do botão de alternância no cabeçalho.
   */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME_KEY, theme);

    const btnToggle = document.getElementById('btnToggleTheme');
    btnToggle.setAttribute(
      'aria-label',
      `Mudar para tema ${theme === 'light' ? 'escuro' : 'claro'}`
    );
    btnToggle.innerHTML = theme === 'light' ? '🌙' : '☀️';
    btnToggle.style.fontSize = '1.1rem';
  }

  /**
   * Inicializa o tema usando a preferência salva anteriormente ou, na primeira
   * visita, respeitando o tema do sistema operacional do usuário.
   */
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
    } else {
      const prefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }
  }

  // Evento de clique no botão de alternância de tema
  document.getElementById('btnToggleTheme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  });

  // ========================================================================
  // 2. GERENCIAMENTO DA CHAVE DE API (BYOK — Bring Your Own Key)
  // ========================================================================

  /**
   * Recupera a API Key dando prioridade ao sessionStorage (sessão temporária)
   * e depois ao localStorage (persistência contínua).
   */
  function getStoredApiKey() {
    return (
      sessionStorage.getItem(STORAGE_API_KEY) ||
      localStorage.getItem(STORAGE_API_KEY) ||
      ''
    );
  }

  /**
   * Atualiza o texto e a bolinha colorida de status da chave no cabeçalho.
   */
  function updateApiKeyBadge() {
    const key = getStoredApiKey();
    const dot = document.getElementById('apiKeyDot');
    const label = document.getElementById('apiKeyStatusLabel');

    if (key) {
      dot.classList.add('configured');
      label.textContent = 'API Ativa';
    } else {
      dot.classList.remove('configured');
      label.textContent = 'API Key';
    }
  }

  const apiKeyModal = document.getElementById('apiKeyModal');
  const apiKeyInput = document.getElementById('apiKeyInput');
  const apiKeyFileInput = document.getElementById('apiKeyFileInput');

  /**
   * Abre o modal de configuração já preenchido com a chave atual (mascarada)
   * e marca o rádio correspondente ao modo de armazenamento em uso.
   */
  function openApiKeyModal() {
    const existingKey = getStoredApiKey();
    apiKeyInput.value = existingKey;
    apiKeyInput.type = 'password';
    document.getElementById('btnToggleKeyVisibility').innerHTML =
      '<i data-lucide="eye"></i>';

    const isSession = Boolean(sessionStorage.getItem(STORAGE_API_KEY));
    const radios = document.querySelectorAll('input[name="storageMode"]');
    radios.forEach((r) => {
      r.checked = isSession ? r.value === 'session' : r.value === 'local';
    });

    apiKeyModal.classList.remove('hidden');
    refreshIcons();
    apiKeyInput.focus();
  }

  /**
   * Fecha o modal ocultando o backdrop.
   */
  function closeApiKeyModal() {
    apiKeyModal.classList.add('hidden');
  }

  // Botões que abrem ou fecham o modal
  document
    .getElementById('btnOpenApiModal')
    .addEventListener('click', openApiKeyModal);
  document
    .getElementById('btnCloseApiModal')
    .addEventListener('click', closeApiKeyModal);
  document
    .getElementById('btnConfigureKeyFromResult')
    .addEventListener('click', openApiKeyModal);

  // Permite fechar o modal clicando fora da caixa (no fundo escuro)
  apiKeyModal.addEventListener('click', (e) => {
    if (e.target === apiKeyModal) closeApiKeyModal();
  });

  // Alterna a visibilidade da chave entre texto oculto (password) e legível (text)
  document
    .getElementById('btnToggleKeyVisibility')
    .addEventListener('click', () => {
      const isPassword = apiKeyInput.type === 'password';
      apiKeyInput.type = isPassword ? 'text' : 'password';
      document.getElementById('btnToggleKeyVisibility').innerHTML =
        `<i data-lucide="${isPassword ? 'eye-off' : 'eye'}"></i>`;
      refreshIcons();
    });

  // Aciona o input de arquivo oculto ao clicar em "Carregar chave de arquivo"
  document.getElementById('btnImportKeyFile').addEventListener('click', () => {
    apiKeyFileInput.click();
  });

  // Lê o arquivo selecionado (.txt/.key/.json) e extrai a chave do Gemini
  apiKeyFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || '').trim();
      // Extrai a chave mesmo se o arquivo tiver texto extra ou estrutura JSON
      const match = content.match(/AIza[0-9A-Za-z\-_]{30,}/);
      apiKeyInput.value = match ? match[0] : content;
      apiKeyFileInput.value = '';
    };
    reader.readAsText(file);
  });

  // Salva a chave no armazenamento escolhido (local ou session) e aplica imediatamente
  document.getElementById('btnSaveApiKey').addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    const mode = document.querySelector(
      'input[name="storageMode"]:checked'
    )?.value;

    // Limpa ambos antes de salvar para evitar conflito entre local e session
    localStorage.removeItem(STORAGE_API_KEY);
    sessionStorage.removeItem(STORAGE_API_KEY);

    if (key) {
      if (mode === 'session') {
        sessionStorage.setItem(STORAGE_API_KEY, key);
      } else {
        localStorage.setItem(STORAGE_API_KEY, key);
      }
    }

    updateApiKeyBadge();
    closeApiKeyModal();

    // Se o usuário já estiver na tela de resultados, gera o insight automaticamente
    if (!viewResults.classList.contains('hidden') && activeSimulationId && key) {
      loadInsightForSimulation(activeSimulationId, true);
    }
  });

  // Remove a chave salva de ambos os armazenamentos
  document.getElementById('btnRemoveApiKey').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_API_KEY);
    sessionStorage.removeItem(STORAGE_API_KEY);
    apiKeyInput.value = '';
    updateApiKeyBadge();
    closeApiKeyModal();
  });

  // ========================================================================
  // 3. PERSISTÊNCIA DAS SIMULAÇÕES (localStorage)
  // ========================================================================

  /**
   * Retorna todas as simulações salvas em um array (ou vazio se não houver / der erro).
   */
  function getAllSimulations() {
    try {
      const raw = localStorage.getItem(STORAGE_SIMULATIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  /**
   * Cria um registro único com ID e data ISO, salva no localStorage e retorna o ID.
   */
  function saveNewSimulation(data) {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sim-${Date.now()}`;
    const record = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
    };

    const list = getAllSimulations();
    list.push(record);
    localStorage.setItem(STORAGE_SIMULATIONS_KEY, JSON.stringify(list));
    return id;
  }

  /**
   * Busca uma simulação específica pelo ID.
   */
  function getSimulationById(id) {
    return getAllSimulations().find((item) => item.id === id) || null;
  }

  /**
   * Atualiza campos específicos (ex: insight ou chatHistory) de uma simulação salva.
   */
  function updateSimulationRecord(id, updatedFields) {
    const list = getAllSimulations();
    const updated = list.map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    localStorage.setItem(STORAGE_SIMULATIONS_KEY, JSON.stringify(updated));
  }

  /**
   * Exclui uma simulação específica do localStorage pelo ID.
   */
  function deleteSimulationById(id) {
    const list = getAllSimulations().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_SIMULATIONS_KEY, JSON.stringify(list));
  }

  // ========================================================================
  // 4. MÁSCARA DE MOEDA E NAVEGAÇÃO ENTRE TELAS (SPA)
  // ========================================================================

  /**
   * Formata dígitos digitados pelo usuário em moeda brasileira em tempo real
   * (ex: "150000" -> "1.500,00").
   */
  function formatCurrencyMask(value) {
    const digits = String(value).replace(/\D/g, '');
    if (!digits) return '';

    const number = Number(digits) / 100;
    if (isNaN(number)) return '';

    return number.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Oculta todas as telas e exibe apenas a tela solicitada, rolando para o topo.
   */
  function switchView(targetView) {
    viewForm.classList.add('hidden');
    viewResults.classList.add('hidden');
    viewHistory.classList.add('hidden');
    targetView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ========================================================================
  // 5. FORMULÁRIO EM 6 ETAPAS
  // ========================================================================

  /**
   * Atualiza o card do formulário com os dados, máscara, ícone, prefixo/sufixo
   * e estado dos botões correspondentes ao índice currentStepIndex.
   */
  function renderStep() {
    const step = FORM_STEPS[currentStepIndex];
    const total = FORM_STEPS.length;
    const currentNumber = currentStepIndex + 1;
    
    // Verifica se o tipo de teclado/input mudou em relação à etapa anterior
    const nextType = step.type === 'number' ? 'number' : 'text';
    const nextInputMode =
      step.type === 'currency' || step.type === 'number' ? 'numeric' : 'text';

    const keyboardChanged =
      stepInput.type !== nextType || stepInput.inputMode !== nextInputMode;

    if (keyboardChanged) {
      // Remove o foco do campo atual para sinalizar o fechamento do teclado anterior
      stepInput.blur();
    }

    // Configura propriedades do input conforme o tipo da etapa
    stepInput.value = formData[step.id] || '';
    stepInput.placeholder = step.placeholder;
    stepInput.maxLength = step.maxLength;
    stepInput.type = nextType;
    stepInput.inputMode = nextInputMode;


    // Atualiza texto e largura da barra de progresso
    progressLabel.textContent = `Passo ${currentNumber} de ${total}`;
    const percent = (currentNumber / total) * 100;
    progressFill.style.width = `${percent}%`;
    progressFill.setAttribute('aria-valuenow', String(currentNumber));

    // Atualiza cabeçalho visual da etapa
    stepIconBox.innerHTML = STEP_ICONS_SVG[step.icon] || STEP_ICONS_SVG['wallet'];
    stepTitle.textContent = step.title;
    stepQuestion.textContent = step.question;

    // Configura propriedades do input conforme o tipo da etapa
    stepInput.value = formData[step.id] || '';
    stepInput.placeholder = step.placeholder;
    stepInput.maxLength = step.maxLength;
    stepInput.type = step.type === 'number' ? 'number' : 'text';
    stepInput.inputMode =
      step.type === 'currency' || step.type === 'number' ? 'numeric' : 'text';

    // Define limites de 1 a 120 meses apenas na etapa numérica (prazo)
    if (step.type === 'number') {
      stepInput.min = '1';
      stepInput.max = '120';
    } else {
      stepInput.removeAttribute('min');
      stepInput.removeAttribute('max');
    }

    // Exibe ou oculta prefixo ("R$")
    if (step.prefix) {
      inputPrefix.textContent = step.prefix;
      inputPrefix.classList.remove('hidden');
      prefixDivider.classList.remove('hidden');
    } else {
      inputPrefix.classList.add('hidden');
      prefixDivider.classList.add('hidden');
    }

    // Exibe ou oculta sufixo ("meses")
    if (step.suffix) {
      inputSuffix.textContent = step.suffix;
      inputSuffix.classList.remove('hidden');
      suffixDivider.classList.remove('hidden');
    } else {
      inputSuffix.classList.add('hidden');
      suffixDivider.classList.add('hidden');
    }

    // Exibe os botões customizados (+ / -) apenas na etapa de prazo
    if (step.type === 'number') {
      numberStepper?.classList.remove('hidden');
    } else {
      numberStepper?.classList.add('hidden');
    }

    // Oculta o botão Voltar no primeiro passo
    if (currentStepIndex === 0) {
      btnStepBack.classList.add('hidden');
    } else {
      btnStepBack.classList.remove('hidden');
    }

    // No último passo troca o texto do botão para "Gerar simulação ✨"
    if (step.submitLabel) {
      btnNextLabel.textContent = step.submitLabel;
      btnNextIcon.classList.add('hidden');
    } else {
      btnNextLabel.textContent = 'Próximo';
      btnNextIcon.classList.remove('hidden');
    }

    validateCurrentStepInput();
    refreshIcons();
    stepInput.focus();
  }

  /**
   * Valida o valor atual e habilita ou desabilita o botão "Próximo / Gerar".
   */
  function validateCurrentStepInput() {
    const step = FORM_STEPS[currentStepIndex];
    const val = stepInput.value.trim();

    if (!val) {
      btnStepNext.disabled = true;
      return false;
    }

    if (step.type === 'number') {
      const num = parseInt(val, 10);
      const valid = !isNaN(num) && num >= 1 && num <= 120;
      btnStepNext.disabled = !valid;
      return valid;
    }

    btnStepNext.disabled = false;
    return true;
  }

  // Aplica máscara monetária enquanto o usuário digita e revalida o campo
  stepInput.addEventListener('input', (e) => {
    const step = FORM_STEPS[currentStepIndex];
    if (step.type === 'currency') {
      e.target.value = formatCurrencyMask(e.target.value);
    }
    validateCurrentStepInput();
  });

  // Botão "+" do stepper numérico (aumenta o prazo até o máximo de 120 meses)
  document.getElementById('btnStepInc')?.addEventListener('click', () => {
    const current = parseInt(stepInput.value, 10) || 0;
    if (current < 120) {
      stepInput.value = String(current + 1);
      validateCurrentStepInput();
    }
  });

  // Botão "-" do stepper numérico (diminui o prazo até o mínimo de 1 mês)
  document.getElementById('btnStepDec')?.addEventListener('click', () => {
    const current = parseInt(stepInput.value, 10) || 1;
    if (current > 1) {
      stepInput.value = String(current - 1);
      validateCurrentStepInput();
    }
  });

  // Salva o valor digitado e retorna para a etapa anterior
  btnStepBack.addEventListener('click', () => {
    if (currentStepIndex > 0) {
      formData[FORM_STEPS[currentStepIndex].id] = stepInput.value.trim();
      currentStepIndex -= 1;
      renderStep();
    }
  });

  // Avança para a próxima etapa ou, na última, salva a simulação e abre os resultados
  stepForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateCurrentStepInput()) return;

    const step = FORM_STEPS[currentStepIndex];
    formData[step.id] = stepInput.value.trim();

    if (currentStepIndex + 1 < FORM_STEPS.length) {
      currentStepIndex += 1;
      renderStep();
    } else {
      const newId = saveNewSimulation(formData);
      openSimulationResults(newId);
    }
  });

  /**
   * Reinicia todo o estado do formulário e leva o usuário para o Passo 1.
   */
  function startNewSimulation() {
    currentStepIndex = 0;
    formData = {};
    activeSimulationId = null;
    switchView(viewForm);
    renderStep();
  }

  // ========================================================================
  // 6. TELA DE RESULTADOS E RENDERIZAÇÃO DO INSIGHT DA IA
  // ========================================================================

  const aiStatusIndicator = document.getElementById('aiStatusIndicator');
  const aiStatusText = document.getElementById('aiStatusText');

  /**
   * Atualiza o texto dinâmico ao lado do spinner enquanto a IA processa.
   */
  function updateAIStatus(message) {
    if (aiStatusText) aiStatusText.textContent = message;
  }

  /**
   * Alterna qual estado visual do card de IA está visível:
   * 'loading' (skeleton + spinner), 'nokey', 'error' ou 'content' (insight + chat).
   */
  function setAIState(stateName) {
    if (aiStatusIndicator) {
      if (stateName === 'loading') {
        aiStatusIndicator.classList.remove('hidden');
      } else {
        aiStatusIndicator.classList.add('hidden');
      }
    }

    document.getElementById('aiLoadingState').classList.add('hidden');
    document.getElementById('aiNoKeyState').classList.add('hidden');
    document.getElementById('aiErrorState').classList.add('hidden');
    document.getElementById('aiContentState').classList.add('hidden');
    if (aiChatContainer) aiChatContainer.classList.add('hidden');

    if (stateName === 'loading') {
      document.getElementById('aiLoadingState').classList.remove('hidden');
    } else if (stateName === 'nokey') {
      document.getElementById('aiNoKeyState').classList.remove('hidden');
    } else if (stateName === 'error') {
      document.getElementById('aiErrorState').classList.remove('hidden');
    } else if (stateName === 'content') {
      document.getElementById('aiContentState').classList.remove('hidden');
      if (aiChatContainer) aiChatContainer.classList.remove('hidden');
    }
  }

  /**
   * Escapa caracteres especiais HTML para evitar injeção de código (XSS)
   * ao exibir textos vindos do usuário ou da API da IA.
   */
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

  /**
   * Monta o HTML estruturado com as 6 seções do JSON retornado pelo Gemini
   * e exibe o card de conteúdo junto com a área de chat contextual.
   */
  function renderInsightContent(insight) {
    const container = document.getElementById('aiContentState');
    const statusMap = {
      viable: 'Meta viável no prazo',
      needs_adjustment: 'Ajuste necessário',
      unfeasible: 'Meta inviável no prazo',
    };

    const statusKey = insight?.feasibility?.status || 'needs_adjustment';
    const statusLabel = statusMap[statusKey] || 'Análise concluída';

    const buildListItems = (items) =>
      (Array.isArray(items) ? items : [])
        .map((item) => `<li>${escapeHTML(item)}</li>`)
        .join('');

    container.innerHTML = `
      <section class="ai-section">
        <div class="ai-section-header">
          <span class="ai-section-title">🎯 Viabilidade da Meta</span>
          <span class="badge-status badge-${escapeHTML(statusKey)}">${escapeHTML(statusLabel)}</span>
        </div>
        <p class="ai-paragraph">${escapeHTML(insight?.feasibility?.content)}</p>
      </section>

      <section class="ai-section">
        <h3 class="ai-section-title" style="margin-bottom: 0.35rem;">💰 Diagnóstico Financeiro</h3>
        <p class="ai-paragraph">${escapeHTML(insight?.diagnosis?.content)}</p>
      </section>

      <section class="ai-section">
        <h3 class="ai-section-title" style="margin-bottom: 0.35rem;">📋 Sugestões Práticas</h3>
        <ol class="ai-list">${buildListItems(insight?.suggestions?.items)}</ol>
      </section>

      <section class="ai-section">
        <h3 class="ai-section-title" style="margin-bottom: 0.35rem;">💡 Como Aumentar sua Renda</h3>
        <ol class="ai-list">${buildListItems(insight?.extraIncome?.items)}</ol>
      </section>

      <section class="ai-section">
        <h3 class="ai-section-title" style="margin-bottom: 0.35rem;">🏦 Sugestões de Investimento</h3>
        <ol class="ai-list">${buildListItems(insight?.investment?.items)}</ol>
      </section>

      <section class="ai-section" style="margin-bottom: 0;">
        <h3 class="ai-section-title" style="margin-bottom: 0.35rem;">🚀 Mensagem Final</h3>
        <p class="ai-paragraph">${escapeHTML(insight?.motivation?.content)}</p>
      </section>
    `;

    setAIState('content');
  }

  /**
   * Carrega o insight salvo em cache (localStorage) ou faz uma nova chamada
   * à API do Gemini via PlanejAI_Service.getInsight().
   */
  async function loadInsightForSimulation(simulationId, forceRefresh = false) {
    const simulation = getSimulationById(simulationId);
    if (!simulation) return;

    // Restaura o histórico do chat salvo nessa simulação (ou zera se for refresh forçado)
    currentChatHistory = forceRefresh
      ? []
      : Array.isArray(simulation.chatHistory)
        ? [...simulation.chatHistory]
        : [];
    if (aiChatMessages) {
      aiChatMessages.innerHTML = '';
      currentChatHistory.forEach((msg) => appendChatBubble(msg.role, msg.text));
    }

    // Se já houver insight salvo e não for atualização forçada, exibe instantaneamente
    if (simulation.insight && !forceRefresh) {
      renderInsightContent(simulation.insight);
      return;
    }

    const apiKey = getStoredApiKey();
    if (!apiKey) {
      setAIState('nokey');
      return;
    }

    setAIState('loading');
    updateAIStatus('Iniciando análise...');

    try {
      const insight = await PlanejAI_Service.getInsight(
        simulation,
        apiKey,
        (statusMsg) => updateAIStatus(statusMsg)
      );
      updateSimulationRecord(simulationId, { insight });
      renderInsightContent(insight);
    } catch (err) {
      document.getElementById('aiErrorMessage').textContent =
        `⚠️ ${err.message || 'Erro ao gerar o diagnóstico. Tente novamente.'}`;
      setAIState('error');
    }
  }

  /**
   * Preenche os cards numéricos da Tela 2 com os dados da simulação selecionada
   * e dispara o carregamento do diagnóstico por IA.
   */
  function openSimulationResults(id) {
    const data = getSimulationById(id);
    if (!data) {
      startNewSimulation();
      return;
    }

    activeSimulationId = id;
    const monthlySavings = PlanejAI_Service.calcMonthlySavings(data);

    document.getElementById('resGoalAmount').textContent = `R$ ${data.goalAmount}`;
    document.getElementById('resGoalName').textContent = data.goalName;
    document.getElementById('resGoalDeadline').textContent =
      `${data.goalDeadline} meses`;

    document.getElementById('resMonthlySavings').textContent =
      `R$ ${PlanejAI_Service.formatBRL(monthlySavings)}`;
    document.getElementById('resMonthlySavingsSub').textContent =
      monthlySavings >= 0
        ? 'Saldo disponível por mês'
        : 'Orçamento mensal negativo';

    document.getElementById('resIncome').textContent = `R$ ${data.income}`;
    document.getElementById('resExpenses').textContent = `R$ ${data.expenses}`;
    document.getElementById('resDebts').textContent = `R$ ${data.debts}`;

    switchView(viewResults);
    loadInsightForSimulation(id, false);
  }

  // Botão "Atualizar" no cabeçalho do card de IA
  document
    .getElementById('btnRegenerateInsight')
    .addEventListener('click', () => {
      if (activeSimulationId) {
        loadInsightForSimulation(activeSimulationId, true);
      }
    });

  // Botão "Tentar novamente" exibido no estado de erro
  document.getElementById('btnRetryInsight').addEventListener('click', () => {
    if (activeSimulationId) {
      loadInsightForSimulation(activeSimulationId, true);
    }
  });

  // ========================================================================
  // 7. TELA DE HISTÓRICO
  // ========================================================================

  /**
   * Renderiza a lista de simulações salvas (da mais recente para a mais antiga)
   * ou exibe o estado vazio caso não exista nenhum registro.
   */
  function renderHistory() {
    const list = getAllSimulations().slice().reverse();
    const grid = document.getElementById('historyList');
    const emptyBox = document.getElementById('historyEmpty');
    const clearBtn = document.getElementById('btnClearHistory');

    if (list.length === 0) {
      grid.innerHTML = '';
      emptyBox.classList.remove('hidden');
      clearBtn.classList.add('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    clearBtn.classList.remove('hidden');

    grid.innerHTML = list
      .map((item) => {
        const savings = PlanejAI_Service.calcMonthlySavings(item);
        return `
        <div class="card history-item-card">
          <div>
            <div class="stat-header">
              <i data-lucide="goal" class="stat-icon"></i>
              <span class="stat-label">${escapeHTML(item.goalDeadline)} meses</span>
            </div>
            <h3 class="step-question" style="margin-bottom: 0.35rem; font-size: 1.15rem;">
              ${escapeHTML(item.goalName)}
            </h3>
            <p class="stat-subtitle">
              Meta: <strong>R$ ${escapeHTML(item.goalAmount)}</strong> · 
              Saldo/mês: <strong>R$ ${PlanejAI_Service.formatBRL(savings)}</strong>
            </p>
          </div>
          <div class="history-item-actions">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1" data-open-id="${escapeHTML(item.id)}">
              Ver resultado
            </button>
            <button type="button" class="btn btn-ghost btn-sm text-danger" data-delete-id="${escapeHTML(item.id)}" title="Excluir">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      `;
      })
      .join('');

    // Eventos dos botões "Ver resultado" de cada card
    grid.querySelectorAll('[data-open-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openSimulationResults(btn.getAttribute('data-open-id'));
      });
    });

    // Eventos dos botões de exclusão individual
    grid.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteSimulationById(btn.getAttribute('data-delete-id'));
        renderHistory();
      });
    });

    renderStaticIcons();
    refreshIcons();
  }

  // Navegação global do cabeçalho e botões de atalho
  document.getElementById('logoLink').addEventListener('click', (e) => {
    e.preventDefault();
    startNewSimulation();
  });

  document
    .getElementById('btnNewSimulation')
    .addEventListener('click', startNewSimulation);

  document
    .getElementById('btnStartFirstSim')
    .addEventListener('click', startNewSimulation);

  document.getElementById('btnHistory').addEventListener('click', () => {
    switchView(viewHistory);
    renderHistory();
  });

  document.getElementById('btnClearHistory').addEventListener('click', () => {
    if (confirm('Deseja apagar todas as simulações salvas neste navegador?')) {
      localStorage.removeItem(STORAGE_SIMULATIONS_KEY);
      renderHistory();
    }
  });

  // ========================================================================
  // 8. CHAT CONTEXTUAL SOBRE A SIMULAÇÃO
  // ========================================================================

  /**
   * Adiciona uma nova bolha de mensagem ('user' ou 'ai') na área de chat e
   * faz a rolagem automática para o final da conversa.
   */
  function appendChatBubble(role, text) {
    const div = document.createElement('div');
    div.className = `chat-bubble ${role}`;
    div.textContent = text;
    aiChatMessages.appendChild(div);
    aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
    return div;
  }

  // Envio de novas perguntas sobre a simulação atual
  if (aiChatForm) {
    aiChatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const question = aiChatInput.value.trim();
      if (!question) return;

      const apiKey = getStoredApiKey();
      if (!apiKey) {
        openApiKeyModal();
        return;
      }

      const simulation = getSimulationById(activeSimulationId);
      if (!simulation) return;

      aiChatInput.value = '';
      btnSendChat.disabled = true;
      appendChatBubble('user', question);
      const loadingBubble = appendChatBubble('ai', 'Pensando...');

      try {
        const reply = await PlanejAI_Service.askFollowUp(
          apiKey,
          simulation,
          currentChatHistory,
          question
        );
        loadingBubble.textContent = reply;
        currentChatHistory.push({ role: 'user', text: question });
        currentChatHistory.push({ role: 'ai', text: reply });
        // Persiste o histórico do chat junto à simulação no localStorage
        updateSimulationRecord(activeSimulationId, { chatHistory: currentChatHistory });
      } catch (err) {
        loadingBubble.textContent =
          'Ops, não consegui responder agora. Tente novamente.';
      } finally {
        btnSendChat.disabled = false;
        aiChatInput.focus();
      }
    });
  }

  // ========================================================================
  // INICIALIZAÇÃO DA APLICAÇÃO
  // Executa a configuração inicial ao carregar a página.
  // ========================================================================
  updateApiKeyBadge();
  initTheme();
  renderStaticIcons();
  renderStep();
});