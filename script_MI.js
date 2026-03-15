const apiEndpoint = '/api/market-intelligence';

let loadingInterval = null;

function setLoadingText(elements, baseText = 'Loading') {
  let dotCount = 0;
  elements.forEach(el => (el.textContent = baseText + '...'));
  loadingInterval = setInterval(() => {
    dotCount = (dotCount + 1) % 4;
    const suffix = '.'.repeat(dotCount);
    elements.forEach(el => (el.textContent = baseText + suffix));
  }, 450);
}

function clearLoadingText() {
  if (loadingInterval) {
    clearInterval(loadingInterval);
    loadingInterval = null;
  }
}

async function fetchMarketIntelligence() {
  const opportunityEl = document.getElementById('opportunityText');
  const expansionEl = document.getElementById('expansionText');
  const emergingEl = document.getElementById('emergingText');
  const refreshBtn = document.getElementById('miRefresh');

  if (!opportunityEl || !expansionEl || !emergingEl || !refreshBtn) return;

  refreshBtn.disabled = true;
  setLoadingText([opportunityEl, expansionEl, emergingEl]);

  try {
    const res = await fetch(apiEndpoint, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const data = await res.json();

    opportunityEl.textContent = data.opportunity || 'No opportunity insight available.';
    expansionEl.textContent = data.expansion || 'No expansion insight available.';
    emergingEl.textContent = data.emerging_trend || 'No emerging trend insight available.';
  } catch (err) {
    const message = 'Unable to load market insights. Try again.';
    opportunityEl.textContent = message;
    expansionEl.textContent = message;
    emergingEl.textContent = message;
    console.error('Market intelligence load error:', err);
  } finally {
    clearLoadingText();
    refreshBtn.disabled = false;
  }
}

function loadMarketIntelligence() {
  void fetchMarketIntelligence();
}

window.addEventListener('DOMContentLoaded', () => {
  const refreshBtn = document.getElementById('miRefresh');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', fetchMarketIntelligence);
  }
});

// Compatibility stubs (optional)
function loadProfile() { /* no-op */ }
function chartDefaults() { /* no-op */ }
