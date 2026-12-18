/* ==========================================================================
   CONTROLADOR PRINCIPAL DA APLICAÇÃO (Vanilla JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_SIMULATIONS_KEY = 'simulation-data';
  const STORAGE_THEME_KEY = 'planejai-theme';
  const STORAGE_API_KEY = 'planejai-gemini-api-key';

  // Definição exata das 6 etapas originais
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

  const STEP_ICONS_SVG = {
    'piggy-bank': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/></svg>`,
    'credit-card': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
    'landmark': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`,
    'goal': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13V2l8 4-8 4"/><path d="M20.561 10.222a9 9 0 1 1-12.55-5.29"/><path d="M8.002 9.997a5 5 0 1 0 8.9 2.02"/></svg>`,
    'wallet': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    'calendar-clock': `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/></svg>`,
  };
  
  // Estado em memória
  let currentStepIndex = 0;
  let formData = {};
  let activeSimulationId = null;

  // Variáveis de estado do chat
  const aiChatContainer = document.getElementById('aiChatContainer');
  const aiChatMessages = document.getElementById('aiChatMessages');
  const aiChatForm = document.getElementById('aiChatForm');
  const aiChatInput = document.getElementById('aiChatInput');
  const btnSendChat = document.getElementById('btnSendChat');
  let currentChatHistory = [];

  // Referências de DOM
  const viewForm = document.getElementById('viewForm');
  const viewResults = document.getElementById('viewResults');
  const viewHistory = document.getElementById('viewHistory');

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

  function refreshIcons() {
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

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

  document.getElementById('btnToggleTheme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  });

  // ========================================================================
  // 2. GERENCIAMENTO DA CHAVE DE API (BYOK)
  // ========================================================================
  function getStoredApiKey() {
    return (
      sessionStorage.getItem(STORAGE_API_KEY) ||
      localStorage.getItem(STORAGE_API_KEY) ||
      ''
    );
  }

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

  function closeApiKeyModal() {
    apiKeyModal.classList.add('hidden');
  }

  document
    .getElementById('btnOpenApiModal')
    .addEventListener('click', openApiKeyModal);
  document
    .getElementById('btnCloseApiModal')
    .addEventListener('click', closeApiKeyModal);
  document
    .getElementById('btnConfigureKeyFromResult')
    .addEventListener('click', openApiKeyModal);

  apiKeyModal.addEventListener('click', (e) => {
    if (e.target === apiKeyModal) closeApiKeyModal();
  });

  document
    .getElementById('btnToggleKeyVisibility')
    .addEventListener('click', () => {
      const isPassword = apiKeyInput.type === 'password';
      apiKeyInput.type = isPassword ? 'text' : 'password';
      document.getElementById('btnToggleKeyVisibility').innerHTML =
        `<i data-lucide="${isPassword ? 'eye-off' : 'eye'}"></i>`;
      refreshIcons();
    });

  document.getElementById('btnImportKeyFile').addEventListener('click', () => {
    apiKeyFileInput.click();
  });

  apiKeyFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || '').trim();
      // Extrai a chave mesmo se o arquivo tiver texto extra ou JSON
      const match = content.match(/AIza[0-9A-Za-z\-_]{30,}/);
      apiKeyInput.value = match ? match[0] : content;
      apiKeyFileInput.value = '';
    };
    reader.readAsText(file);
  });

  document.getElementById('btnSaveApiKey').addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    const mode = document.querySelector(
      'input[name="storageMode"]:checked'
    )?.value;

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

    // Se estiver na tela de resultados sem insight gerado, dispara automaticamente
    if (!viewResults.classList.contains('hidden') && activeSimulationId && key) {
      loadInsightForSimulation(activeSimulationId, true);
    }
  });

  document.getElementById('btnRemoveApiKey').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_API_KEY);
    sessionStorage.removeItem(STORAGE_API_KEY);
    apiKeyInput.value = '';
    updateApiKeyBadge();
    closeApiKeyModal();
  });

  // ========================================================================
  // 3. PERSISTÊNCIA DAS SIMULAÇÕES (LocalStorage)
  // ========================================================================
  function getAllSimulations() {
    try {
      const raw = localStorage.getItem(STORAGE_SIMULATIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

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

  function getSimulationById(id) {
    return getAllSimulations().find((item) => item.id === id) || null;
  }

  function updateSimulationRecord(id, updatedFields) {
    const list = getAllSimulations();
    const updated = list.map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    localStorage.setItem(STORAGE_SIMULATIONS_KEY, JSON.stringify(updated));
  }

  function deleteSimulationById(id) {
    const list = getAllSimulations().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_SIMULATIONS_KEY, JSON.stringify(list));
  }

  // ========================================================================
  // 4. MÁSCARA DE MOEDA E NAVEGAÇÃO ENTRE TELAS
  // ========================================================================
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
  function renderStep() {
    const step = FORM_STEPS[currentStepIndex];
    const total = FORM_STEPS.length;
    const currentNumber = currentStepIndex + 1;

    progressLabel.textContent = `Passo ${currentNumber} de ${total}`;
    const percent = (currentNumber / total) * 100;
    progressFill.style.width = `${percent}%`;
    progressFill.setAttribute('aria-valuenow', String(currentNumber));

    stepIconBox.innerHTML = STEP_ICONS_SVG[step.icon] || STEP_ICONS_SVG['wallet'];
    stepTitle.textContent = step.title;
    stepQuestion.textContent = step.question;

    // Configuração do input
    stepInput.value = formData[step.id] || '';
    stepInput.placeholder = step.placeholder;
    stepInput.maxLength = step.maxLength;
    stepInput.type = step.type === 'number' ? 'number' : 'text';
    stepInput.inputMode =
      step.type === 'currency' || step.type === 'number' ? 'numeric' : 'text';

    if (step.type === 'number') {
      stepInput.min = '1';
      stepInput.max = '120';
    } else {
      stepInput.removeAttribute('min');
      stepInput.removeAttribute('max');
    }

    // Prefixo R$
    if (step.prefix) {
      inputPrefix.textContent = step.prefix;
      inputPrefix.classList.remove('hidden');
      prefixDivider.classList.remove('hidden');
    } else {
      inputPrefix.classList.add('hidden');
      prefixDivider.classList.add('hidden');
    }

    // Sufixo meses
    if (step.suffix) {
      inputSuffix.textContent = step.suffix;
      inputSuffix.classList.remove('hidden');
      suffixDivider.classList.remove('hidden');
    } else {
      inputSuffix.classList.add('hidden');
      suffixDivider.classList.add('hidden');
    }

    if (step.type === 'number') {
      numberStepper?.classList.remove('hidden');
    } else {
      numberStepper?.classList.add('hidden');
    }

    // Botão Voltar
    if (currentStepIndex === 0) {
      btnStepBack.classList.add('hidden');
    } else {
      btnStepBack.classList.remove('hidden');
    }

    // Botão Próximo / Gerar Simulação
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

  stepInput.addEventListener('input', (e) => {
    const step = FORM_STEPS[currentStepIndex];
    if (step.type === 'currency') {
      e.target.value = formatCurrencyMask(e.target.value);
    }
    validateCurrentStepInput();
  });

  document.getElementById('btnStepInc')?.addEventListener('click', () => {
    const current = parseInt(stepInput.value, 10) || 0;
    if (current < 120) {
      stepInput.value = String(current + 1);
      validateCurrentStepInput();
    }
  });

  document.getElementById('btnStepDec')?.addEventListener('click', () => {
    const current = parseInt(stepInput.value, 10) || 1;
    if (current > 1) {
      stepInput.value = String(current - 1);
      validateCurrentStepInput();
    }
  });
  btnStepBack.addEventListener('click', () => {
    if (currentStepIndex > 0) {
      formData[FORM_STEPS[currentStepIndex].id] = stepInput.value.trim();
      currentStepIndex -= 1;
      renderStep();
    }
  });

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

  function startNewSimulation() {
    currentStepIndex = 0;
    formData = {};
    activeSimulationId = null;
    switchView(viewForm);
    renderStep();
  }

  // ========================================================================
  // 6. TELA DE RESULTADOS E RENDERIZAÇÃO DO INSIGHT
  // ========================================================================

  const aiStatusIndicator = document.getElementById('aiStatusIndicator');
  const aiStatusText = document.getElementById('aiStatusText');

  function updateAIStatus(message) {
    if (aiStatusText) aiStatusText.textContent = message;
  }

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

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  }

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

  async function loadInsightForSimulation(simulationId, forceRefresh = false) {
    const simulation = getSimulationById(simulationId);
    if (!simulation) return;

    // Restaura o histórico do chat salvo nessa simulação (ou zera se for refresh forçado)
    currentChatHistory = forceRefresh ? [] : (Array.isArray(simulation.chatHistory) ? [...simulation.chatHistory] : []);
    if (aiChatMessages) {
      aiChatMessages.innerHTML = '';
      currentChatHistory.forEach((msg) => appendChatBubble(msg.role, msg.text));
    }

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
      const insight = await PlanejAI_Service.getInsight(simulation, apiKey, (statusMsg) => updateAIStatus(statusMsg));
      updateSimulationRecord(simulationId, { insight });
      renderInsightContent(insight);
    } catch (err) {
      document.getElementById('aiErrorMessage').textContent =
        `⚠️ ${err.message || 'Erro ao gerar o diagnóstico. Tente novamente.'}`;
      setAIState('error');
    }
  }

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

  document
    .getElementById('btnRegenerateInsight')
    .addEventListener('click', () => {
      if (activeSimulationId) {
        loadInsightForSimulation(activeSimulationId, true);
      }
    });

  document.getElementById('btnRetryInsight').addEventListener('click', () => {
    if (activeSimulationId) {
      loadInsightForSimulation(activeSimulationId, true);
    }
  });

  // ========================================================================
  // 7. TELA DE HISTÓRICO
  // ========================================================================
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

    grid.querySelectorAll('[data-open-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openSimulationResults(btn.getAttribute('data-open-id'));
      });
    });

    grid.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteSimulationById(btn.getAttribute('data-delete-id'));
        renderHistory();
      });
    });

    renderStaticIcons();
    refreshIcons();
  }

  // Navegação do Header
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
  function appendChatBubble(role, text) {
    const div = document.createElement('div');
    div.className = `chat-bubble ${role}`;
    div.textContent = text;
    aiChatMessages.appendChild(div);
    aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
    return div;
  }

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
  // INICIALIZAÇÃO
  // ========================================================================
  updateApiKeyBadge();
  initTheme();
  renderStaticIcons()
  renderStep();
});