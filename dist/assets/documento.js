const documentText = document.querySelector('[data-document]');

async function refreshDocument() {
  const content = await campanha.read().catch(() => campanha.defaults);
  documentText.textContent = content[documentText.dataset.document];
}

refreshDocument();
addEventListener('pageshow', event => {
  if (event.persisted) refreshDocument();
});
