// PC Builder Pro - a local-first desktop build simulator.
const partsData = {
  CPU: [
    { name: 'Ryzen 5 7600', price: 229, score: 91, socket: 'AM5', power: 65 },
    { name: 'Ryzen 7 7800X3D', price: 379, score: 97, socket: 'AM5', power: 120 },
    { name: 'Core i7-14700K', price: 379, score: 95, socket: 'LGA1700', power: 125 }
  ],
  GPU: [
    { name: 'RTX 4060 Ti', price: 399, score: 84, power: 165 },
    { name: 'RTX 4070 Super', price: 599, score: 92, power: 220 },
    { name: 'RTX 4090', price: 1599, score: 99, power: 450 }
  ],
  Motherboard: [
    { name: 'Gigabyte B650 Elite', price: 199, score: 88, socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5' },
    { name: 'MSI B550M-A', price: 149, score: 82, socket: 'AM4', formFactor: 'mATX', memoryType: 'DDR4' },
    { name: 'ASUS Z790 Pro', price: 299, score: 90, socket: 'LGA1700', formFactor: 'ATX', memoryType: 'DDR5' }
  ],
  RAM: [
    { name: '16GB DDR5', price: 89, score: 10, memoryType: 'DDR5' },
    { name: '32GB DDR5', price: 149, score: 14, memoryType: 'DDR5' },
    { name: '32GB DDR4', price: 99, score: 12, memoryType: 'DDR4' }
  ],
  Storage: [
    { name: '1TB NVMe SSD', price: 89, score: 16 },
    { name: '2TB NVMe SSD', price: 149, score: 18 },
    { name: '4TB NVMe SSD', price: 249, score: 20 }
  ],
  'CPU Cooler': [
    { name: 'Thermalright Peerless', price: 49, score: 11, supportedSockets: ['AM4', 'AM5', 'LGA1700'] },
    { name: 'NZXT Kraken 240', price: 149, score: 15, supportedSockets: ['AM4', 'AM5', 'LGA1700'] },
    { name: 'be quiet! Dark Rock', price: 89, score: 13, supportedSockets: ['AM4', 'AM5'] }
  ],
  'Power Supply': [
    { name: '750W Gold', price: 109, score: 10, wattage: 750 },
    { name: '1000W Platinum', price: 199, score: 13, wattage: 1000 },
    { name: '1200W Titanium', price: 279, score: 15, wattage: 1200 }
  ],
  Case: [
    { name: 'Fractal Pop Air', price: 89, score: 9, formFactor: 'mATX', style: 'compact' },
    { name: 'Lian Li O11 Dynamic', price: 159, score: 12, formFactor: 'ATX', style: 'tower' },
    { name: 'NZXT H9 Flow', price: 169, score: 12, formFactor: 'ATX', style: 'mesh' }
  ]
};

const state = {
  selected: {},
  history: []
};

const controls = document.getElementById('controls');
const summaryList = document.getElementById('summaryList');
const warningList = document.getElementById('warningList');
const priceChart = document.getElementById('priceChart');
const fpsList = document.getElementById('fpsList');
const totalPrice = document.getElementById('totalPrice');
const performanceScore = document.getElementById('performanceScore');
const powerUsage = document.getElementById('powerUsage');
const compatibilityFlag = document.getElementById('compatibilityFlag');
const previewCaseName = document.getElementById('previewCaseName');
const previewStatus = document.getElementById('previewStatus');
const rgbPicker = document.getElementById('rgbPicker');
const caseIllustration = document.getElementById('caseIllustration');
const loadingOverlay = document.getElementById('loadingOverlay');
const historyList = document.getElementById('historyList');
const cpuSlot = document.getElementById('cpuSlot');
const gpuSlot = document.getElementById('gpuSlot');
const coolerSlot = document.getElementById('coolerSlot');
const ramSlot = document.getElementById('ramSlot');
const ssdSlot = document.getElementById('ssdSlot');
const psuSlot = document.getElementById('psuSlot');
const motherboardSlot = document.getElementById('motherboardSlot');
const caseBody = document.querySelector('.case-body');

function init() {
  buildControls();
  initializeDefaults();
  attachEvents();
  render();
  window.setTimeout(() => loadingOverlay.classList.add('hidden'), 700);
}

function buildControls() {
  Object.keys(partsData).forEach((category) => {
    const card = document.createElement('div');
    card.className = 'control-card';
    card.innerHTML = `
      <label for="${category}">${category}</label>
      <select id="${category}"></select>
    `;
    controls.appendChild(card);
  });
}

function initializeDefaults() {
  Object.keys(partsData).forEach((category) => {
    const select = document.getElementById(category);
    partsData[category].forEach((part, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = `${part.name} — $${part.price}`;
      select.appendChild(option);
    });
    select.value = 0;
    state.selected[category] = partsData[category][0];
  });

  const savedHistory = JSON.parse(localStorage.getItem('pcBuilderHistory') || '[]');
  state.history = savedHistory;
  renderHistory();
}

function attachEvents() {
  Object.keys(partsData).forEach((category) => {
    document.getElementById(category).addEventListener('change', (event) => {
      const selectedIndex = Number(event.target.value);
      state.selected[category] = partsData[category][selectedIndex];
      render();
    });
  });

  document.getElementById('saveBtn').addEventListener('click', saveBuild);
  document.getElementById('loadBtn').addEventListener('click', loadLastBuild);
  document.getElementById('resetBtn').addEventListener('click', resetBuild);
  document.getElementById('exportBtn').addEventListener('click', exportAsPdf);
  document.getElementById('screenshotBtn').addEventListener('click', downloadScreenshot);
  rgbPicker.addEventListener('input', (event) => {
    document.documentElement.style.setProperty('--accent', event.target.value);
  });
}

function render() {
  const selectedParts = Object.entries(state.selected);
  const warnings = evaluateCompatibility();
  const total = selectedParts.reduce((sum, [category, part]) => sum + part.price, 0);
  const performance = calculatePerformance();
  const power = calculatePower();

  totalPrice.textContent = `$${total}`;
  performanceScore.textContent = `${performance}/100`;
  powerUsage.textContent = `${power} W`;
  compatibilityFlag.textContent = warnings.length ? 'Warning' : 'Ready';
  compatibilityFlag.style.color = warnings.length ? 'var(--danger)' : 'var(--success)';

  renderSummary(selectedParts);
  renderWarnings(warnings);
  renderPriceChart(selectedParts);
  renderFpsEstimate();
  renderPreview();
  renderHistory();
}

function renderSummary(selectedParts) {
  summaryList.innerHTML = '';
  selectedParts.forEach(([category, part]) => {
    const item = document.createElement('li');
    item.innerHTML = `<strong>${category}</strong> — ${part.name} <span>$${part.price}</span>`;
    summaryList.appendChild(item);
  });
}

function evaluateCompatibility() {
  const warnings = [];
  const cpu = state.selected.CPU;
  const motherboard = state.selected.Motherboard;
  const ram = state.selected.RAM;
  const cooler = state.selected['CPU Cooler'];
  const psu = state.selected['Power Supply'];
  const casePart = state.selected.Case;

  if (cpu.socket !== motherboard.socket) {
    warnings.push(`CPU socket ${cpu.socket} is incompatible with ${motherboard.name}.`);
  }

  if (casePart.formFactor !== motherboard.formFactor && casePart.formFactor !== 'ATX') {
    warnings.push(`The selected case does not fully support ${motherboard.formFactor} motherboards.`);
  }

  if (ram.memoryType !== motherboard.memoryType) {
    warnings.push(`RAM type ${ram.memoryType} does not match ${motherboard.name}.`);
  }

  if (!cooler.supportedSockets.includes(cpu.socket)) {
    warnings.push(`The cooler is not compatible with ${cpu.socket}.`);
  }

  const requiredPower = cpu.power + state.selected.GPU.power + 120;
  if (psu.wattage < requiredPower) {
    warnings.push(`The PSU is underpowered for this build. ${requiredPower}W required.`);
  }

  return warnings;
}

function calculatePerformance() {
  const cpuScore = state.selected.CPU.score;
  const gpuScore = state.selected.GPU.score;
  const memScore = state.selected.RAM.score;
  const storageScore = state.selected.Storage.score;
  const caseScore = state.selected.Case.score;
  const combined = cpuScore * 0.35 + gpuScore * 0.35 + memScore * 0.1 + storageScore * 0.1 + caseScore * 0.1;
  return Math.round(combined);
}

function calculatePower() {
  const cpu = state.selected.CPU.power;
  const gpu = state.selected.GPU.power;
  return cpu + gpu + 90;
}

function renderWarnings(warnings) {
  warningList.innerHTML = '';
  if (!warnings.length) {
    const item = document.createElement('li');
    item.textContent = 'Everything looks good. Your parts should work well together.';
    warningList.appendChild(item);
    return;
  }

  warnings.forEach((warning) => {
    const item = document.createElement('li');
    item.textContent = warning;
    warningList.appendChild(item);
  });
}

function renderPriceChart(selectedParts) {
  priceChart.innerHTML = '';
  const categories = ['CPU', 'GPU', 'Motherboard', 'RAM', 'Storage', 'CPU Cooler', 'Power Supply', 'Case'];
  const maxPrice = Math.max(...categories.map((category) => state.selected[category].price));

  categories.forEach((category) => {
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    const part = state.selected[category];
    const height = Math.max(12, (part.price / maxPrice) * 100);
    bar.style.height = `${height}%`;
    bar.innerHTML = `<span>${category}</span>`;
    priceChart.appendChild(bar);
  });
}

function renderFpsEstimate() {
  fpsList.innerHTML = '';
  const cpu = state.selected.CPU.score;
  const gpu = state.selected.GPU.score;
  const games = [
    { name: 'Rocket League', fps: Math.round(55 + (gpu - 70) * 0.8 + (cpu - 85) * 0.3) },
    { name: 'Fortnite', fps: Math.round(110 + (gpu - 70) * 0.9 + (cpu - 85) * 0.2) },
    { name: 'Call of Duty', fps: Math.round(90 + (gpu - 70) * 0.85 + (cpu - 85) * 0.25) },
    { name: 'Apex Legends', fps: Math.round(140 + (gpu - 70) * 0.65 + (cpu - 85) * 0.2) }
  ];

  games.forEach((game) => {
    const item = document.createElement('li');
    item.textContent = `${game.name}: ${game.fps} FPS`;
    fpsList.appendChild(item);
  });
}

function renderPreview() {
  const casePart = state.selected.Case;
  const cpu = state.selected.CPU;
  const gpu = state.selected.GPU;
  const cooler = state.selected['CPU Cooler'];
  const ram = state.selected.RAM;
  const storage = state.selected.Storage;
  const psu = state.selected['Power Supply'];
  const motherboard = state.selected.Motherboard;
  const warnings = evaluateCompatibility();

  previewCaseName.textContent = `Case: ${casePart.name}`;
  previewStatus.textContent = warnings.length ? 'Status: Needs attention' : 'Status: Ready to build';
  caseBody.className = `case-body ${casePart.style}`;
  caseIllustration.style.setProperty('--accent', document.documentElement.style.getPropertyValue('--accent') || '#00f5ff');

  cpuSlot.textContent = `${cpu.name}`;
  gpuSlot.textContent = `${gpu.name}`;
  coolerSlot.textContent = `${cooler.name}`;
  ramSlot.textContent = `${ram.name}`;
  ssdSlot.textContent = `${storage.name}`;
  psuSlot.textContent = `${psu.name}`;
  motherboardSlot.textContent = `${motherboard.name}`;
}

function saveBuild() {
  const buildName = prompt('Name this build:', `Build ${state.history.length + 1}`);
  if (!buildName) return;
  const record = {
    name: buildName,
    parts: { ...state.selected },
    total: Object.values(state.selected).reduce((sum, part) => sum + part.price, 0),
    timestamp: new Date().toLocaleString()
  };
  state.history.unshift(record);
  state.history = state.history.slice(0, 6);
  localStorage.setItem('pcBuilderHistory', JSON.stringify(state.history));
  renderHistory();
}

function loadLastBuild() {
  if (!state.history.length) {
    alert('No saved builds yet.');
    return;
  }
  const latest = state.history[0];
  Object.keys(partsData).forEach((category) => {
    const match = partsData[category].find((part) => part.name === latest.parts[category].name);
    const select = document.getElementById(category);
    if (match) {
      const index = partsData[category].indexOf(match);
      select.value = index;
      state.selected[category] = match;
    }
  });
  render();
}

function resetBuild() {
  initializeDefaults();
  render();
}

function exportAsPdf() {
  window.print();
}

function downloadScreenshot() {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#04070d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = 'bold 34px Segoe UI';
  ctx.fillText('Custom Pc Builder', 80, 110);
  ctx.font = '24px Segoe UI';
  ctx.fillStyle = '#8fa2c7';
  ctx.fillText(`Total: $${Object.values(state.selected).reduce((sum, part) => sum + part.price, 0)}`, 80, 160);
  ctx.fillText(`Performance: ${calculatePerformance()}/100`, 80, 205);
  ctx.fillText(`Power: ${calculatePower()}W`, 80, 250);

  let y = 330;
  Object.entries(state.selected).forEach(([category, part]) => {
    ctx.fillStyle = '#e8f1ff';
    ctx.fillText(`${category}: ${part.name}`, 80, y);
    y += 36;
  });

  const link = document.createElement('a');
  link.download = 'pc-builder-pro-screenshot.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function renderHistory() {
  historyList.innerHTML = '';
  if (!state.history.length) {
    const empty = document.createElement('div');
    empty.className = 'history-item';
    empty.textContent = 'No saved builds yet.';
    historyList.appendChild(empty);
    return;
  }

  state.history.forEach((entry, index) => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `<span>${entry.name} — $${entry.total}</span><small>${entry.timestamp}</small>`;
    item.addEventListener('click', () => loadHistoryEntry(index));
    historyList.appendChild(item);
  });
}

function loadHistoryEntry(index) {
  const entry = state.history[index];
  Object.keys(partsData).forEach((category) => {
    const match = partsData[category].find((part) => part.name === entry.parts[category].name);
    const select = document.getElementById(category);
    if (match) {
      const selectedIndex = partsData[category].indexOf(match);
      select.value = selectedIndex;
      state.selected[category] = match;
    }
  });
  render();
}

init();
