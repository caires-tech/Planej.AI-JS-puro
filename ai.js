/* ==========================================================================
   MÓDULO DE INTELIGÊNCIA ARTIFICIAL (Google Gemini Client-Side BYOK)
   ========================================================================== */

const PlanejAI_Service = (() => {
  const RESPONSE_SCHEMA = `{
  "feasibility": {
    "status": "viable" | "needs_adjustment" | "unfeasible",
    "content": "<Análise Mencione a atingível com disponível. meta no números o objetiva os prazo relevantes. se sobre valor é>"
  },
  "diagnosis": {
    "content": "<Diagnóstico % a com comprometida comprometimento da do dívidas, e está financeira. focado gastos isso no o orçamento: para quanto que renda representa saúde>"
  },
  "suggestions": {
    "items": ["<Sugestão concreta e gastos o orçamento ou para prática reduzir reorganizar>"]
  },
  "extraIncome": {
    "items": ["<Ideia a brasileira com compatível extra gerar para prática realidade renda>"]
  },
  "investment": {
    "items": ["<Sugestão a acessível apresentado, atingir com de em foco investimento meta o para perfil>"]
  },
  "motivation": {
    "content": "<Mensagem a citando e final meta motivacional nome. pelo personalizada,>"
  }
}`;

  function parseCurrency(value) {
    if (typeof value === 'number') return value;
    if (!value) return 0;
    return (
      parseFloat(
        String(value)
          .replace(/\./g, '')
          .replace(',', '.')
          .replace(/[^\d.-]/g, '')
      ) || 0
    );
  }

  function formatBRL(num) {
    return num.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function calcMonthlySavings(simulation) {
    return (
      parseCurrency(simulation.income) -
      parseCurrency(simulation.expenses) -
      parseCurrency(simulation.debts)
    );
  }

  function buildAIPrompt(simulation) {
    const { income, expenses, debts, goalName, goalAmount, goalDeadline } =
      simulation;

    const monthlySavings = calcMonthlySavings(simulation);
    const deadlineMonths = Math.max(1, parseInt(goalDeadline, 10) || 1);
    const monthlySavingsNeeded = parseCurrency(goalAmount) / deadlineMonths;
    const balanceAfterGoal = monthlySavings - monthlySavingsNeeded;

    return `Você é um educador financeiro especializado em finanças pessoais. 
Analise os dados abaixo e gere um diagnóstico financeiro personalizado com linguagem clara, didática e encorajadora, 
voltado para pessoas sem conhecimento financeiro. O diagnóstico será exibido diretamente ao usuário no app, 
fale sempre em segunda pessoa ("você tem...", "sua meta...").

Dados da simulação:
- Renda mensal bruta: R$ ${income}
- Custos fixos essenciais: R$ ${expenses}
- Dívidas e parcelas mensais: R$ ${debts}
- Valor disponível por mês: R$ ${formatBRL(monthlySavings)} reais
- Meta: ${goalName}
- Custo da meta: R$ ${goalAmount}
- Prazo desejado: ${deadlineMonths} meses
- Economia mensal necessária para atingir a meta no prazo: R$ ${formatBRL(monthlySavingsNeeded)} reais
- Saldo após reserva para a meta: R$ ${formatBRL(balanceAfterGoal)} reais

Retorne APENAS um JSON válido, sem texto adicional, sem blocos de código, neste formato exato:

${RESPONSE_SCHEMA}

Regras:
- Todos os textos em português do Brasil
- Máximo de 4 itens por lista
- Seja específico ao citar valores calculados
- Não repita informações entre seções
- Nunca use markdown dentro dos valores do JSON
- Para o campo "feasibility.status", use os seguintes critérios:
  - "viable": saldo após reserva para a meta é maior ou igual a 0
  - "needs_adjustment": saldo negativo de até 20% do valor da economia mensal necessária
  - "unfeasible": saldo negativo superior a 20% do valor da economia mensal necessária`;
  }

  function cleanJsonText(rawText) {
    return rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }

  async function requestModel(modelName, apiKey, prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000); // 45s máx por modelo

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json',
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let detail = `Erro HTTP ${response.status}`;
        try {
          const errData = await response.json();
          if (errData?.error?.message) detail = errData.error.message;
        } catch (_) {}

        const err = new Error(detail);
        err.status = response.status;
        throw err;
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('A IA retornou uma resposta vazia.');

      return JSON.parse(cleanJsonText(text));
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error('Tempo limite excedido (servidor congestionado).');
      }
      throw err;
    }
  }

  async function getInsight(simulation, apiKey) {
    if (!apiKey || !apiKey.trim()) {
      throw new Error('Chave API do Gemini não informada.');
    }

    const prompt = buildAIPrompt(simulation);
    const models = [
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash',
      'gemini-flash-latest',
    ];
    let lastError = null;

    for (const model of models) {
      try {
        return await requestModel(model, apiKey.trim(), prompt);
        console.log(`Tentando modelo: ${model}...`); //teste 
      } catch (err) {
        console.warn(`Falha no modelo ${model}:`, err.message); //teste
        lastError = err;
        // Se for chave inválida (400/403), interrompe imediatamente sem tentar outro modelo
        if (err.status === 400 || err.status === 403) {
          throw new Error(
            'Chave API inválida ou sem permissão. Verifique sua chave no Google AI Studio.'
          );
        }
      }
    }

    throw new Error(
      lastError?.message || 'Erro ao gerar o diagnóstico. Tente novamente.'
    );
  }

async function askFollowUp(apiKey, simulation, chatHistory, userQuestion) {
    const models = [
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash',
      'gemini-flash-latest',
    ];

    const contextPrompt = `
Você é o assistente financeiro do Planej.ai. O usuário já recebeu um diagnóstico para a seguinte simulação:
- Renda mensal: R$ ${simulation.income}
- Custos fixos: R$ ${simulation.expenses}
- Dívidas/parcelas: R$ ${simulation.debts}
- Meta: ${simulation.goalName}
- Valor da meta: R$ ${simulation.goalAmount}
- Prazo: ${simulation.goalDeadline} meses

Responda de forma clara, direta, amigável e prática (no máximo 3 frases curtas ou tópicos breves).

Histórico da conversa:
${chatHistory.map((m) => `${m.role === 'user' ? 'Usuário' : 'IA'}: ${m.text}`).join('\n')}

Nova pergunta do usuário: ${userQuestion}
    `.trim();

    let lastError = null;
    for (const modelName of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: contextPrompt }] }],
            generationConfig: { temperature: 0.7 },
          }),
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text.trim();
      } catch (err) {
        clearTimeout(timeoutId);
        lastError = err;
      }
    }

    throw lastError || new Error('Não foi possível obter resposta agora.');
  }

  return {
    parseCurrency,
    formatBRL,
    calcMonthlySavings,
    getInsight,
    askFollowUp,
  };
})();