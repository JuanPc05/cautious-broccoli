// ===========================
//   HAPIBANK — DIGITAL ALCHEMY
//   script.js
// ===========================

// ====== GLOBAL STATE ======
const appState = {
  user: {
    name: 'Alejandro',
    username: '@alex_hapi_24',
    level: 'ELITE CYBER NILE',
  },
  balances: {
    corriente: 12450.00,
    ahorros: 5300.20,
    credito: 2400.00,
  },
  selectedTransferDest: 'ahorros',
  selectedTransferSource: 'corriente',
  withdrawalAmount: 200,
};

// ====== VIEW NAVIGATION ======
function showView(viewName) {
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
    v.style.display = 'none';
  });
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.style.display = viewName === 'admin' ? 'flex' : 'block';
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
  closeProfileMenu();
}

// ====== AUTH ======
function doLogin() {
  const email = document.getElementById('login-email').value;
  const pass = document.getElementById('login-pass').value;

  if (!email || !pass) {
    shakeElement(document.querySelector('#view-login .auth-card'));
    return;
  }
  // Simulate login
  showView('dashboard');
  updateBalancesUI();
}

function togglePass(inputId) {
  const input = document.getElementById(inputId);
  input.type = input.type === 'password' ? 'text' : 'password';
}

// ====== REGISTER ======
function selectProduct(el) {
  document.querySelectorAll('.product-option').forEach(p => {
    p.classList.remove('selected');
    p.querySelector('.radio-custom').classList.remove('active');
  });
  el.classList.add('selected');
  el.querySelector('.radio-custom').classList.add('active');
}

function goStep2() {
  const name = document.getElementById('reg-name')?.value || '';
  const user = document.getElementById('reg-user')?.value || '';

  // Show step 2
  document.getElementById('reg-step1').style.display = 'none';
  document.getElementById('reg-step2').style.display = 'block';
  document.getElementById('step-fill').style.width = '100%';
  document.getElementById('step-label').textContent = 'Paso 2 de 2: Confirmación';

  const selectedProduct = document.querySelector('.product-option.selected');
  const productName = selectedProduct ? selectedProduct.querySelector('strong').textContent : 'Cuenta de Ahorros';

  document.getElementById('confirm-user').textContent = user || '@alex_hapi_24';
  document.getElementById('confirm-product').textContent = '💰 ' + productName;
}

// ====== PROFILE MENU ======
function toggleProfileMenu() {
  const menu = document.getElementById('profile-menu');
  menu.classList.toggle('hidden');
}

function closeProfileMenu() {
  const menu = document.getElementById('profile-menu');
  if (menu) menu.classList.add('hidden');
}

document.addEventListener('click', function(e) {
  const menu = document.getElementById('profile-menu');
  const avatar = document.querySelector('.profile-avatar');
  if (menu && avatar && !menu.contains(e.target) && !avatar.contains(e.target)) {
    menu.classList.add('hidden');
  }
});

// ====== TRANSFER ======
function updateTransferDisplay() {
  const val = parseFloat(document.getElementById('transfer-amount-input').value) || 0;
  document.getElementById('transfer-amount-display').textContent = formatCurrency(val);
}

function doTransfer() {
  const amountInput = document.getElementById('transfer-amount-input');
  const amount = parseFloat(amountInput.value) || 0;

  if (amount <= 0) {
    shakeElement(amountInput);
    return;
  }

  const source = appState.selectedTransferSource;
  const dest = appState.selectedTransferDest;

  if (appState.balances[source] < amount) {
    alert('Saldo insuficiente en la cuenta origen.');
    return;
  }

  // Update balances
  appState.balances[source] -= amount;
  appState.balances[dest] += amount;
  updateBalancesUI();

  // Add to activity
  addActivity({
    icon: '↔',
    iconClass: 'salary',
    name: 'Transferencia realizada',
    date: 'Ahora • Transferencia',
    amount: -amount,
  });

  // Show success
  document.getElementById('s-amount').textContent = '$' + formatCurrency(amount);
  document.getElementById('s-concept').textContent = `A ${dest === 'ahorros' ? 'Cuenta Ahorros' : 'Cyber Card'}`;
  showSuccessModal('transfer');

  amountInput.value = '';
  document.getElementById('transfer-amount-display').textContent = '0.00';
}

function switchDestTab(tab, btn) {
  document.querySelectorAll('.dest-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('dest-mis').style.display = tab === 'mis' ? 'block' : 'none';
  document.getElementById('dest-terceros').style.display = tab === 'terceros' ? 'block' : 'none';
}

function selectDest(el, dest) {
  document.querySelectorAll('.dest-option').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
  appState.selectedTransferDest = dest;
}

function selectSource(el, source) {
  document.querySelectorAll('.source-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  appState.selectedTransferSource = source;
}

// ====== DEPOSIT ======
function selectDepositOpt(el) {
  document.querySelectorAll('.deposit-opt').forEach(d => {
    d.classList.remove('selected');
    const ind = d.querySelector('.opt-indicator');
    if (ind) ind.remove();
  });
  el.classList.add('selected');
  const indicator = document.createElement('div');
  indicator.className = 'opt-indicator';
  indicator.textContent = '●';
  el.appendChild(indicator);
}

function setDeposit(amount) {
  document.getElementById('deposit-display').textContent = formatNumber(amount);
  document.getElementById('deposit-input').value = amount;
}

function updateDeposit() {
  const val = document.getElementById('deposit-input').value || '0';
  document.getElementById('deposit-display').textContent = formatNumber(parseFloat(val) || 0);
}

function doDeposit() {
  const amount = parseFloat(document.getElementById('deposit-input').value) || 0;
  if (amount <= 0) {
    shakeElement(document.getElementById('deposit-input'));
    return;
  }

  appState.balances.ahorros += amount;
  updateBalancesUI();

  addActivity({
    icon: '💵',
    iconClass: 'salary',
    name: 'Consignación recibida',
    date: 'Ahora • Depósito',
    amount: amount,
  });

  document.getElementById('s-amount').textContent = '$' + formatCurrency(amount);
  document.getElementById('s-concept').textContent = 'Consignación';
  showSuccessModal('deposit');

  document.getElementById('deposit-input').value = '';
  document.getElementById('deposit-display').textContent = '0';
}

// ====== WITHDRAWAL ======
let withdrawalStr = '200';

function setWithdrawal(amount) {
  withdrawalStr = String(amount);
  document.getElementById('withdrawal-display').textContent = '$' + formatCurrency(amount);
  document.querySelectorAll('.quick-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
}

function numpadInput(digit) {
  if (withdrawalStr === '0') withdrawalStr = digit;
  else withdrawalStr += digit;
  const val = parseFloat(withdrawalStr) || 0;
  document.getElementById('withdrawal-display').textContent = '$' + formatCurrency(val);
}

function numpadClear() {
  withdrawalStr = '0';
  document.getElementById('withdrawal-display').textContent = '$0.00';
}

function numpadDelete() {
  if (withdrawalStr.length <= 1) {
    withdrawalStr = '0';
  } else {
    withdrawalStr = withdrawalStr.slice(0, -1);
  }
  const val = parseFloat(withdrawalStr) || 0;
  document.getElementById('withdrawal-display').textContent = '$' + formatCurrency(val);
}

function doWithdrawal() {
  const amount = parseFloat(withdrawalStr) || 0;
  if (amount <= 0) return;
  if (appState.balances.corriente < amount) {
    alert('Saldo insuficiente.');
    return;
  }
  appState.balances.corriente -= amount;
  updateBalancesUI();

  const code1 = Math.floor(1000 + Math.random() * 9000);
  const code2 = Math.floor(1000 + Math.random() * 9000);

  document.getElementById('s-amount').textContent = '$' + formatCurrency(amount);
  document.getElementById('s-concept').textContent = 'Retiro sin tarjeta';
  document.querySelector('.success-details .success-detail-row:nth-child(3) span:last-child').textContent = `${code1} — ${code2}`;

  showSuccessModal('withdrawal');
}

// ====== SIMULATOR ======
let simCuotas = 12;

function calcSimulator() {
  const amount = parseFloat(document.getElementById('sim-amount').value) || 0;
  const cuotas = parseInt(document.getElementById('sim-slider').value) || 12;
  const monthlyRate = 0.02; // 2% monthly interest
  let monthly;
  if (cuotas === 1) {
    monthly = amount;
  } else {
    monthly = (amount * monthlyRate * Math.pow(1 + monthlyRate, cuotas)) / (Math.pow(1 + monthlyRate, cuotas) - 1);
  }
  document.getElementById('sim-result').innerHTML = `$${formatCurrency(monthly)} <small>/mes</small>`;
}

function updateSimSlider() {
  const val = parseInt(document.getElementById('sim-slider').value);
  simCuotas = val;
  document.getElementById('sim-cuotas-label').textContent = `${val} cuotas`;

  // Highlight preset buttons
  document.querySelectorAll('.cuota-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.textContent) === val);
  });
  calcSimulator();
}

function setCuotas(n) {
  simCuotas = n;
  document.getElementById('sim-slider').value = n;
  document.getElementById('sim-cuotas-label').textContent = `${n} cuotas`;
  document.querySelectorAll('.cuota-btn').forEach(b => b.classList.toggle('active', parseInt(b.textContent) === n));
  calcSimulator();
}

// ====== PROFILE ======
function switchProfileTab(tab, btn) {
  document.querySelectorAll('.ptab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.getElementById('profile-personal').classList.toggle('hidden', tab !== 'personal');
  document.getElementById('profile-security').classList.toggle('hidden', tab !== 'security');
}

// ====== SUCCESS MODAL ======
function showSuccessModal(type) {
  const modal = document.getElementById('success-modal');
  modal.classList.remove('hidden');

  if (type === 'profile') {
    document.getElementById('success-title').textContent = '¡Cambios Guardados!';
    document.getElementById('success-sub').textContent = 'PERFIL ACTUALIZADO';
    document.getElementById('success-details').innerHTML = `
      <div class="success-detail-row">
        <span>ACCIÓN REALIZADA</span>
        <span>Actualización de Datos Personales</span>
      </div>
    `;
  } else if (type === 'admin') {
    document.getElementById('success-title').textContent = '¡Usuario Creado!';
    document.getElementById('success-sub').textContent = 'OPERACIÓN EXITOSA';
    document.getElementById('success-details').innerHTML = `
      <div class="success-detail-row">
        <span>ACCIÓN</span><span class="neon-text">Usuario registrado en el sistema</span>
      </div>
    `;
  } else {
    document.getElementById('success-title').textContent = '¡Listo!';
    document.getElementById('success-sub').textContent = 'OPERACIÓN EXITOSA';
  }
}

function closeSuccessModal() {
  document.getElementById('success-modal').classList.add('hidden');
  // If it was a profile save, go back to profile
  showView('dashboard');
}

// ====== HELPERS ======
function formatCurrency(n) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n) {
  return n.toLocaleString('es-CO');
}

function updateBalancesUI() {
  const { corriente, ahorros, credito } = appState.balances;

  // Dashboard
  const bc = document.getElementById('balance-corriente');
  const ba = document.getElementById('balance-ahorros');
  const br = document.getElementById('balance-credito');
  if (bc) bc.textContent = '$' + formatCurrency(corriente);
  if (ba) ba.textContent = '$' + formatCurrency(ahorros);
  if (br) br.textContent = '$' + formatCurrency(credito);

  // Transfer source chips
  const sc = document.getElementById('src-corriente');
  const sa = document.getElementById('src-ahorros');
  const sr = document.getElementById('src-credito');
  if (sc) sc.textContent = '$' + formatCurrency(corriente);
  if (sa) sa.textContent = '$' + formatCurrency(ahorros);
  if (sr) sr.textContent = '$' + formatCurrency(credito);

  // Product view
  const pb = document.getElementById('product-balance');
  if (pb) pb.textContent = '$' + formatCurrency(credito);
}

function addActivity(item) {
  const list = document.getElementById('activity-list');
  if (!list) return;
  const div = document.createElement('div');
  div.className = 'activity-item';
  div.innerHTML = `
    <div class="activity-icon ${item.iconClass}">${item.icon}</div>
    <div class="activity-info">
      <div class="activity-name">${item.name}</div>
      <div class="activity-date">${item.date}</div>
    </div>
    <div class="activity-amount ${item.amount < 0 ? 'negative' : 'positive'}">
      ${item.amount < 0 ? '-' : '+'}$${formatCurrency(Math.abs(item.amount))}
    </div>
  `;
  list.prepend(div);
}

function shakeElement(el) {
  if (!el) return;
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => el.style.animation = '', 400);
}

// Add shake keyframe dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%,60% { transform: translateX(-8px); }
    40%,80% { transform: translateX(8px); }
  }
`;
document.head.appendChild(shakeStyle);

// Mobile nav toggle
function toggleMobileNav() {
  // Simple mobile nav toggle
  const nav = document.querySelector('.landing-nav');
  if (!nav) return;
  const links = nav.querySelector('.nav-links');
  const actions = nav.querySelector('.nav-actions');
  if (links) links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
  if (actions) actions.style.display = actions.style.display === 'flex' ? 'none' : 'flex';
}

// ====== INIT ======
document.addEventListener('DOMContentLoaded', function() {
  // Show landing by default
  showView('landing');

  // Source chip click handlers
  document.querySelectorAll('.source-chip').forEach((chip, i) => {
    const sources = ['corriente', 'ahorros', 'credito'];
    chip.addEventListener('click', () => selectSource(chip, sources[i]));
  });

  // Initialize balances display
  updateBalancesUI();

  // Scroll animation for landing
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.feature-card, .account-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
});

