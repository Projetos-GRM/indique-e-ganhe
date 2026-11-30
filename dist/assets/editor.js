const form = document.getElementById('editor-form');
const message = document.getElementById('message');
const saveButton = document.getElementById('save');
let current;
async function init() {
  try {
    current = await campanha.read();
    for (const key of Object.keys(campanha.defaults)) form.elements[key].value = current[key];
    form.elements.imageAlt.value = current.imageAlt || 'Cliente sorrindo em casa';
    showFiles();
    saveButton.disabled = false;
  } catch {
    message.textContent = 'O armazenamento local está indisponível. Abra a página em um navegador com armazenamento permitido.';
  }
}
function showFiles() {
  document.getElementById('image-summary').textContent = 'Imagem atual · ' + (current.image?.name || 'Fotografia institucional');
  document.getElementById('video-summary').textContent = 'Vídeo atual · ' + (current.video?.name || 'Guia ilustrado da indicação');
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const next = { ...current };
  for (const key of Object.keys(campanha.defaults)) {
    next[key] = form.elements[key].value.trim();
    if (!next[key]) { message.textContent = 'Preencha todos os campos de texto.'; form.elements[key].focus(); return; }
  }
  for (const key of ['image', 'video']) {
    const input = form.elements[key];
    const file = input.files[0];
    if (!file) continue;
    if (!input.accept.split(',').includes(file.type)) {
      message.textContent = 'Escolha um arquivo em um dos formatos indicados pelo seletor.';
      input.focus(); return;
    }
    next[key] = file;
  }
  next.imageAlt = form.elements.imageAlt.value.trim();
  saveButton.disabled = true;
  try {
    await campanha.save(next);
    current = next;
    form.elements.image.value = '';
    form.elements.video.value = '';
    showFiles();
    message.textContent = 'Alterações salvas neste navegador.';
  } catch {
    message.textContent = 'Não foi possível salvar. Confira o espaço disponível no navegador e tente novamente.';
  } finally { saveButton.disabled = false; }
});
init();
