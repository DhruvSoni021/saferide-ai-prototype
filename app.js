/* ============================================
   GIGSHIELD — Application Logic
   ============================================ */

// ===== STATE =====
const state = {
  shift: 'day',
  user: null,
  token: null,
};

// ===== LOADER =====
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('fade');
    initCharts();
    initReveal();
  }, 2200);
});

// ===== NAVIGATION =====
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.classList.toggle('scrolled', window.scrollY > 30);

  // Active link highlight
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
});

function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

function scrollTo(target) {
  const el = document.querySelector(target);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ===== PAGE ROUTING =====
function showPage(page) {
  document.getElementById('mainSite').style.display = 'none';
  document.getElementById('navbar').style.display = 'none';
  document.getElementById('authPage').classList.add('hidden');
  document.getElementById('dashboardPage').classList.add('hidden');

  if (page === 'main') {
    document.getElementById('mainSite').style.display = 'block';
    document.getElementById('navbar').style.display = 'flex';
  } else if (page === 'auth') {
    document.getElementById('authPage').classList.remove('hidden');
  } else if (page === 'dashboard') {
    document.getElementById('dashboardPage').classList.remove('hidden');
    initDashCharts();
  } else if (page === 'plans-page') {
    document.getElementById('mainSite').style.display = 'block';
    document.getElementById('navbar').style.display = 'flex';
    setTimeout(() => {
      document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }
}

// ===== AUTH =====
function switchAuth(mode) {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  if (mode === 'login') {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    loginTab.classList.remove('active');
    signupTab.classList.add('active');
  }
}

function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value;
  if (!email || !pass) {
    showToast('⚠️ Please enter your email and password.');
    return;
  }
  // Mock JWT auth
  const mockToken = btoa(JSON.stringify({ email, exp: Date.now() + 3600000 }));
  state.token = mockToken;
  state.user = { name: email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim() || 'User', email };
  const nameEl = document.getElementById('dashUserName');
  if (nameEl) {
    const n = state.user.name;
    nameEl.textContent = n.charAt(0).toUpperCase() + n.slice(1);
  }
  showToast('✅ Logged in successfully!');
  setTimeout(() => showPage('dashboard'), 800);
}

function handleSignup() {
  showToast('🎉 Account created! Welcome to GigShield.');
  setTimeout(() => switchAuth('login'), 1200);
}

// ===== PLANS =====
function selectPlan(planName) {
  if (!state.token) {
    showToast(`⚡ Sign up to choose the ${planName} plan!`);
    setTimeout(() => showPage('auth'), 1000);
    return;
  }
  showToast(`✅ ${planName} plan selected! Your coverage begins immediately.`);
}

// ===== PREMIUM CALCULATOR =====
let calcShift = 'day';

function setShift(shift) {
  calcShift = shift;
  document.querySelectorAll('.shift-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('shift' + shift.charAt(0).toUpperCase() + shift.slice(1)).classList.add('active');
  updateCalc();
}

function updateCalc() {
  const distance = +document.getElementById('calcDistance').value;
  const hours = +document.getElementById('calcHours').value;
  const earnings = +document.getElementById('calcEarnings').value;

  document.getElementById('distVal').textContent = `${distance} km`;
  document.getElementById('hoursVal').textContent = `${hours} hrs`;
  document.getElementById('earnVal').textContent = `₹${earnings.toLocaleString('en-IN')}`;

  // Risk Score Calculation
  let risk = 0;
  risk += Math.min(distance / 20, 40);           // up to 40 pts from distance
  risk += Math.min(hours / 2, 20);                // up to 20 pts from hours
  if (calcShift === 'night') risk += 20;
  else if (calcShift === 'mixed') risk += 10;
  risk -= Math.min(earnings / 1000, 20);          // high earners = lower risk
  risk = Math.max(5, Math.min(95, Math.round(risk)));

  // Premium Calculation: Base + Risk Factor + AI Risk Score
  const base = 150;
  const riskFactor = Math.round(risk * 1.8);
  const aiScore = Math.round(risk * 1.2);
  const total = base + riskFactor + aiScore;

  // Update UI
  document.getElementById('riskScore').textContent = risk;
  document.getElementById('premiumAmt').textContent = total;
  document.getElementById('premiumBreakdown').innerHTML = `
    <span>Base: ₹${base}</span>
    <span>Risk Factor: ₹${riskFactor}</span>
    <span>AI Score: ₹${aiScore}</span>
  `;

  // Gauge
  const gaugeFill = document.getElementById('gaugeFill');
  gaugeFill.style.width = `${risk}%`;
  const colors = risk < 35 ? '#00e5a0' : risk < 65 ? '#f59e0b' : '#ff4d6d';
  gaugeFill.style.background = colors;

  // Status
  const statusEl = document.getElementById('riskStatus');
  if (risk < 35) { statusEl.textContent = '● Low Risk'; statusEl.style.color = '#00e5a0'; }
  else if (risk < 65) { statusEl.textContent = '● Medium Risk'; statusEl.style.color = '#f59e0b'; }
  else { statusEl.textContent = '● High Risk'; statusEl.style.color = '#ff4d6d'; }
}

// Initialize
updateCalc();

// ===== FRAUD DETECTION =====
const fraudDetails = {
  safe: [
    { scenario: 'Normal Delivery Run', reason: 'All metrics within expected range. Trip distance, duration, and delivery count are consistent with historical patterns for this driver.' },
    { scenario: 'Regular Night Shift', reason: 'Night shift pattern matches 6-month behavioral baseline. Distance and hours align with peak demand zones.' },
    { scenario: 'Standard Food Delivery', reason: 'Delivery metrics are normal. Route, timing, and order count consistent with platform averages.' },
  ],
  fraud: [
    { scenario: 'Suspicious Trip', reason: '800km in 3 hours is physically impossible. Speed would exceed 266km/h. GPS data anomaly detected. Claim flagged for manual review.' },
    { scenario: 'Duplicate Claim', reason: 'Same GPS coordinates detected across 3 different account IDs. Device fingerprint match confirms coordinated fraud attempt.' },
  ]
};

let fraudIdx = 0;

function runFraudCheck(el, isFraud) {
  const badgeId = el.querySelector('.scenario-badge').id;
  const badge = document.getElementById(badgeId);

  badge.textContent = 'Analyzing...';
  badge.className = 'scenario-badge badge-loading';

  const resultPanel = document.getElementById('fraudResult');
  resultPanel.innerHTML = `<div style="text-align:center;color:var(--text3);font-size:0.875rem;padding:2rem 0">🔍 Running AI analysis<br/><br/><span style="font-size:0.75rem;color:var(--text3)">Checking 12 fraud indicators...</span></div>`;

  setTimeout(() => {
    if (isFraud) {
      badge.textContent = 'FRAUD';
      badge.className = 'scenario-badge badge-fraud';
      const info = fraudDetails.fraud[Math.floor(Math.random() * fraudDetails.fraud.length)];
      resultPanel.innerHTML = `
        <div class="fraud-result-inner">
          <div class="fraud-verdict danger">🚨 FRAUD DETECTED</div>
          <p class="fraud-reason">${info.reason}</p>
          <div class="fraud-detail-row"><span>Confidence</span><span style="color:var(--danger)">97.4%</span></div>
          <div class="fraud-detail-row"><span>Rules Triggered</span><span style="color:var(--danger)">4 / 12</span></div>
          <div class="fraud-detail-row"><span>Action</span><span style="color:var(--danger)">Claim Blocked</span></div>
          <div class="fraud-detail-row"><span>Case ID</span><span style="color:var(--text3)">#FRD-${Math.random().toString(36).substr(2,8).toUpperCase()}</span></div>
        </div>`;
    } else {
      badge.textContent = 'SAFE';
      badge.className = 'scenario-badge badge-safe';
      const info = fraudDetails.safe[Math.floor(Math.random() * fraudDetails.safe.length)];
      resultPanel.innerHTML = `
        <div class="fraud-result-inner">
          <div class="fraud-verdict safe">✅ VERIFIED SAFE</div>
          <p class="fraud-reason">${info.reason}</p>
          <div class="fraud-detail-row"><span>Confidence</span><span style="color:var(--success)">99.1%</span></div>
          <div class="fraud-detail-row"><span>Rules Passed</span><span style="color:var(--success)">12 / 12</span></div>
          <div class="fraud-detail-row"><span>Action</span><span style="color:var(--success)">Claim Approved</span></div>
          <div class="fraud-detail-row"><span>Processing</span><span style="color:var(--text3)">0.3 seconds</span></div>
        </div>`;
    }
  }, 1200);
}

// ===== CHARTS =====
function initCharts() {
  // Any pre-init if needed
}

let dashChartsInit = false;
function initDashCharts() {
  if (dashChartsInit) return;
  dashChartsInit = true;

  // Earnings Chart
  const eCtx = document.getElementById('earningsChart');
  if (eCtx) {
    new Chart(eCtx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Earnings (₹)',
          data: [1240, 1820, 1100, 1560, 2200, 980, 340],
          backgroundColor: 'rgba(0,229,255,0.15)',
          borderColor: '#00e5ff',
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8899bb', font: { family: 'DM Sans' } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8899bb', font: { family: 'DM Sans' }, callback: v => '₹' + v } }
        }
      }
    });
  }

  // Risk Chart
  const rCtx = document.getElementById('riskChart');
  if (rCtx) {
    new Chart(rCtx, {
      type: 'line',
      data: {
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
        datasets: [{
          label: 'Risk Score',
          data: [55, 48, 42, 50, 38, 34],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.1)',
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#3b82f6',
          pointRadius: 4,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8899bb', font: { family: 'DM Sans' } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8899bb', font: { family: 'DM Sans' } }, min: 0, max: 100 }
        }
      }
    });
  }
}

// ===== DASHBOARD TABS =====
function setDashTab(tab) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dash-link').forEach(l => l.classList.remove('active'));
  const tabEl = document.getElementById(`tab-${tab}`);
  if (tabEl) tabEl.classList.add('active');
}

// ===== TOAST =====
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('planToast');
  const msgEl = document.getElementById('planToastMsg');
  msgEl.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), duration);
}

// ===== CHATBOT =====
const botResponses = {
  premium: "Your premium is calculated as: Base Price (₹150) + Risk Factor + AI Risk Score. Based on your current driving patterns, your weekly premium is ₹412 on the Standard plan.",
  claim: "To file a claim, go to Dashboard → My Claims → New Claim. Our AI reviews most claims in under 60 seconds. Have your trip ID and incident details ready.",
  coverage: "GigShield Standard covers: accidents up to ₹5L, full health insurance, third-party liability, and 7 days income protection. Premium plan extends this to ₹10L with 30-day income protection.",
  risk: "Your risk score (0-100) is calculated using: distance driven, working hours, shift type (night = higher risk), earnings stability, and historical claim data. Lower is better!",
  plan: "We offer 3 plans: Basic (₹299/wk), Standard (₹599/wk — most popular), and Premium (₹999/wk). Your AI-recommended plan based on your profile is Standard.",
  fraud: "Our fraud detection AI checks 12 behavioral indicators including GPS anomalies, speed impossibilities, duplicate claims, and pattern deviations. Detection accuracy is 99.2%.",
  default: "I can help with your premium, claims, coverage details, risk score, or plan selection. What would you like to know more about?",
};

function toggleChat() {
  document.getElementById('chatWindow').classList.toggle('hidden');
}

function sendChat() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;

  const messages = document.getElementById('chatMessages');
  messages.innerHTML += `<div class="chat-msg user">${msg}</div>`;
  input.value = '';

  const lower = msg.toLowerCase();
  let response = botResponses.default;
  if (lower.includes('premium') || lower.includes('price') || lower.includes('cost')) response = botResponses.premium;
  else if (lower.includes('claim')) response = botResponses.claim;
  else if (lower.includes('cover')) response = botResponses.coverage;
  else if (lower.includes('risk') || lower.includes('score')) response = botResponses.risk;
  else if (lower.includes('plan') || lower.includes('basic') || lower.includes('standard')) response = botResponses.plan;
  else if (lower.includes('fraud') || lower.includes('detect')) response = botResponses.fraud;

  setTimeout(() => {
    messages.innerHTML += `<div class="chat-msg bot">${response}</div>`;
    messages.scrollTop = messages.scrollHeight;
  }, 600);
}

// ===== SCROLL REVEAL =====
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.problem-card, .feature-card, .plan-card, .metric-card, .fraud-scenario').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 0.07}s`;
    observer.observe(el);
  });
}

// ===== INIT =====
// Start with main site shown
document.getElementById('authPage').classList.add('hidden');
document.getElementById('dashboardPage').classList.add('hidden');
document.getElementById('mainSite').style.display = 'block';
