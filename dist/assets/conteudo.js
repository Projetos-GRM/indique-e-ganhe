// Apenas conteúdo editorial. O fluxo demonstrativo nunca persiste dados de clientes.
window.campanha = (() => {
  const defaults = {
    intro: 'Indique o Plano Mais para amigos e familiares e participe da campanha de prêmios e descontos.',
    benefitsIntro: 'Quando a pessoa indicada assina o plano, a equipe verifica quais benefícios se aplicam à sua indicação.',
    discountTitle: 'Desconto na mensalidade',
    discountText: 'O desconto pode ser aplicado após a validação da assinatura, conforme as condições da edição vigente.',
    prizeTitle: 'Prêmios da campanha',
    prizeText: 'As indicações validadas podem participar das premiações previstas no regulamento.',
    extraBenefitTitle: 'Mais benefícios',
    extraBenefitText: 'O regulamento da edição vigente informa quais outras vantagens estão disponíveis e como recebê-las.',
    rules: 'A equipe verifica se a indicação resultou em assinatura e se as condições da edição foram atendidas. A concessão de descontos e a entrega de prêmios passam por validação manual.',
    privacy: 'O CPF identifica quem indica. O nome e o telefone da pessoa indicada são usados para o contato comercial e o acompanhamento da indicação. Nesta prévia, os exemplos ficam apenas na memória da página e são descartados ao recarregar.'
  };
  let connection;
  function db() {
    if (!connection) connection = new Promise((resolve, reject) => {
      const request = indexedDB.open('plano-mais-campanha-local', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('editorial');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return connection;
  }
  async function read() {
    const database = await db();
    return new Promise((resolve, reject) => {
      const request = database.transaction('editorial').objectStore('editorial').get('campanha');
      request.onsuccess = () => resolve({ ...defaults, ...request.result });
      request.onerror = () => reject(request.error);
    });
  }
  async function save(value) {
    const database = await db();
    return new Promise((resolve, reject) => {
      const tx = database.transaction('editorial', 'readwrite');
      tx.objectStore('editorial').put(value, 'campanha');
      tx.oncomplete = resolve;
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
  return { defaults, read, save };
})();
