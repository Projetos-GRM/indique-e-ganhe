const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const modal = one('#movie');
const player = modal.querySelector('video');

function updateMedia(element, file) {
  const previous = element.src;
  element.src = URL.createObjectURL(file);
  if (previous.startsWith('blob:')) URL.revokeObjectURL(previous);
}

async function loadEditorial() {
  const content = await campanha.read().catch(() => campanha.defaults);
  all('[data-copy]').forEach(item => { item.textContent = content[item.dataset.copy]; });
  if (content.video instanceof Blob) {
    updateMedia(player, content.video);
    player.removeAttribute('poster');
  }
  if (content.image instanceof Blob) {
    updateMedia(one('#hero-photo'), content.image);
    one('#hero-photo').alt = content.imageAlt || '';
  }
}
loadEditorial();
addEventListener('pageshow', event => { if (event.persisted) loadEditorial(); });
all('[data-watch]').forEach(button => button.addEventListener('click', () => {
  modal.showModal();
  player.play().catch(() => {});
}));
modal.querySelector('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
modal.addEventListener('close', () => player.pause());

const menu = one('#menu');
const toggle = one('.hamburger');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!event.target.closest('.top') || event.target.closest('.top a, .top [data-track]')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const links = all('#menu a');
function highlightSection() {
  const line = one('.top').getBoundingClientRect().bottom + window.innerHeight * .22;
  let current = links[0];
  for (const link of links) {
    if (one(link.hash).getBoundingClientRect().top <= line) current = link;
  }
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let scrollFrame;
function updateNav() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => { highlightSection(); scrollFrame = null; });
}
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', updateNav);
highlightSection();

const demoCpf = '52998224725';
const missingCpfMessage = 'CPF não localizado na base de clientes. Confira o número e tente novamente.';
const digits = value => value.replace(/\D/g, '');
function cpfMask(value) {
  return digits(value).slice(0, 11).replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/(\.\d{3})(\d)/, '$1.$2').replace(/(\.\d{3})(\d)/, '$1-$2');
}
function validCpf(value) {
  if (!/^\d{11}$/.test(value) || /^(\d)\1{10}$/.test(value)) return false;
  for (let i = 9; i < 11; i++) {
    let sum = 0;
    for (let j = 0; j < i; j++) sum += Number(value[j]) * (i + 1 - j);
    if ((sum * 10 % 11) % 10 !== Number(value[i])) return false;
  }
  return true;
}
function phoneMask(value) {
  const n = digits(value).slice(0, 11);
  if (n.length < 3) return n;
  const split = n.length === 11 ? 7 : 6;
  const end = n.slice(split);
  return '(' + n.slice(0, 2) + ') ' + n.slice(2, split) + (end ? '-' + end : '');
}
all('[data-cpf]').forEach(input => input.addEventListener('input', () => { input.value = cpfMask(input.value); }));
one('#telefone').addEventListener('input', event => { event.target.value = phoneMask(event.target.value); });
all('.pane input').forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
function check(input, test, message) {
  input.setCustomValidity(test ? '' : message);
  return input.reportValidity();
}
// A lista existe somente nesta visita e guarda apenas os dados exibidos na prévia.
const examples = new Map([[demoCpf, [
  { name: 'Ana', last: '34', date: '2026-10-15', status: 'Em contato' },
  { name: 'Marcos', last: '78', date: '2026-10-12', status: 'Proposta enviada' },
  { name: 'Juliana', last: '01', date: '2026-10-05', status: 'Venda realizada' }
]]]);
let lastReferrer = '';
let lookup = '';
const trackingDialog = one('#tracking-dialog');
const lookupCpf = one('#lookup-cpf');
const lookupCpfError = one('#lookup-cpf-error');
const referralForm = one('#ref-form');
const referrerCpf = one('#cpf');
const cpfError = one('#cpf-error');
const saveError = one('#ref-save-error');
const sendButton = one('#send-referral');
const sendSpinner = sendButton.firstElementChild;
const sendLabel = sendButton.lastElementChild;
const sendStatus = one('#ref-send-status');
const codeForm = one('#code-form');
const codeInput = one('#code');
const codeError = one('#code-error');

function showPane(container, id) {
  for (const pane of container.querySelectorAll('.pane')) pane.hidden = pane.id !== id;
}

all('[data-open="indicar"]').forEach(control => control.addEventListener('click', () => {
  if (trackingDialog.open) trackingDialog.close();
  showPane(one('.form-box'), 'indicar');
  if (!control.closest('.top, .actions')) one('#indicar h3').focus({ preventScroll: true });
}));

all('[data-track]').forEach(control => control.addEventListener('click', () => {
  lookupCpf.value = cpfMask(lastReferrer);
  showPane(trackingDialog, 'consulta');
  trackingDialog.showModal();
}));
all('[data-track-close]').forEach(control => control.addEventListener('click', () => trackingDialog.close()));
trackingDialog.addEventListener('close', () => {
  lookup = '';
  one('#lookup-form').reset();
  lookupCpf.setCustomValidity('');
  clearFieldError(lookupCpf, lookupCpfError);
  codeForm.reset();
  clearFieldError(codeInput, codeError);
  one('#leads').replaceChildren();
});
one('#back-cpf').addEventListener('click', () => {
  lookup = '';
  codeForm.reset();
  clearFieldError(codeInput, codeError);
  showPane(trackingDialog, 'consulta');
  lookupCpf.focus();
});
function clearFieldError(input, error) {
  error.textContent = '';
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
}

function showFieldError(input, error, message) {
  error.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', error.id);
  input.focus();
}

referrerCpf.addEventListener('input', () => clearFieldError(referrerCpf, cpfError));
lookupCpf.addEventListener('input', () => clearFieldError(lookupCpf, lookupCpfError));
codeInput.addEventListener('input', () => clearFieldError(codeInput, codeError));
one('#fill-example').addEventListener('click', () => {
  clearFieldError(referrerCpf, cpfError);
  saveError.textContent = '';
  referrerCpf.value = cpfMask(demoCpf);
  one('#nome').value = 'Beatriz Exemplo';
  one('#telefone').value = phoneMask('22900000042');
  all('#ref-form input').forEach(input => input.setCustomValidity(''));
});
one('#lookup-example').addEventListener('click', () => {
  clearFieldError(lookupCpf, lookupCpfError);
  lookupCpf.value = cpfMask(demoCpf);
  lookupCpf.setCustomValidity('');
});

function setSendPending(pending) {
  referralForm.setAttribute('aria-busy', String(pending));
  for (const control of referralForm.elements) control.disabled = pending;
  sendSpinner.hidden = !pending;
  sendLabel.textContent = pending ? 'Enviando…' : 'Enviar indicação';
  sendStatus.textContent = pending ? 'Enviando indicação.' : '';
}

async function registerDemoReferral(cpf, firstName, lastDigits, simulateFailure) {
  // A prévia simula o tempo de resposta do cadastro e do CMS.
  await new Promise(resolve => setTimeout(resolve, 900));
  const referrals = examples.get(cpf);
  if (!referrals) return 'cpf-not-found';
  if (simulateFailure) return 'save-error';

  const now = new Date();
  const date = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  referrals.unshift({ name: firstName, last: lastDigits, date, status: 'Indicação recebida' });
  return 'saved';
}

referralForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (sendButton.disabled) return;
  clearFieldError(referrerCpf, cpfError);
  saveError.textContent = '';
  const cpf = digits(referrerCpf.value);
  const names = one('#nome').value.trim().split(/\s+/);
  const phone = digits(one('#telefone').value);
  if (!check(referrerCpf, validCpf(cpf), 'Confira os 11 dígitos do CPF.')) return;
  if (!check(one('#nome'), names.length >= 2 && names.every(word => /^\p{L}[\p{L}\p{M}’'-]*$/u.test(word)), 'Informe nome e sobrenome.')) return;
  if (!check(one('#telefone'), /^[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(phone), 'Informe um telefone com DDD.')) return;

  const simulateFailure = event.submitter?.id === 'simulate-save-error';
  setSendPending(true);
  const result = await registerDemoReferral(cpf, names[0], phone.slice(-2), simulateFailure)
    .catch(() => 'save-error')
    .finally(() => setSendPending(false));

  if (result === 'cpf-not-found') {
    showFieldError(referrerCpf, cpfError, missingCpfMessage);
    return;
  }
  if (result === 'save-error') {
    saveError.textContent = 'Ocorreu um erro ao fazer a indicação. Por favor tente novamente.';
    sendButton.focus({ preventScroll: true });
    return;
  }
  lastReferrer = cpf;
  referralForm.reset();
  showPane(one('.form-box'), 'confirmacao');
  one('#confirmacao h3').focus({ preventScroll: true });
});
one('#lookup-form').addEventListener('submit', event => {
  event.preventDefault();
  const cpf = digits(lookupCpf.value);
  if (!check(lookupCpf, validCpf(cpf), 'Confira os 11 dígitos do CPF.')) return;
  if (!examples.has(cpf)) {
    showFieldError(lookupCpf, lookupCpfError, missingCpfMessage);
    return;
  }
  lookup = cpf;
  showPane(trackingDialog, 'codigo');
  codeInput.focus();
});
function renderRows(rows) {
  const list = one('#leads');
  list.replaceChildren();
  for (const row of rows) {
    const li = document.createElement('li');
    const person = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = row.name;
    const masked = document.createElement('small');
    masked.textContent = '•••••-••' + row.last;
    masked.setAttribute('aria-label', 'Telefone com final ' + row.last);
    person.append(name, masked);
    const status = document.createElement('span');
    status.classList.add('status');
    if (row.status === 'Proposta enviada') status.classList.add('proposal');
    if (row.status === 'Venda realizada') status.classList.add('sold');
    status.textContent = row.status;
    const date = document.createElement('time');
    date.dateTime = row.date;
    date.textContent = row.date.split('-').reverse().join('/');
    li.append(person, status, date);
    list.append(li);
  }
  one('#empty').hidden = rows.length !== 0;
}
codeForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!lookup) return;
  if (codeInput.value !== '246810') {
    showFieldError(codeInput, codeError, 'Código inválido. Confira o código digitado e tente novamente.');
    return;
  }
  clearFieldError(codeInput, codeError);
  renderRows(examples.get(lookup) || []);
  codeForm.reset();
  showPane(trackingDialog, 'lista');
  one('#lista h3').focus();
});
