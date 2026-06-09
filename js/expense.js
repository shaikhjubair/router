/**
 * ============================================================================
 * MY LIFE ROUTER - EXPENSE MANAGER (DYNAMIC EDITION)
 * ============================================================================
 */

// 1. STATE MANAGEMENT
const defaultFinanceState = {
    vaultPin: "2025",
    balances: { totalAvailable: 12450, monthlyIncome: 0, monthlyExpense: 0, totalLent: 0 },
    goals: [
        { id: 'g1', title: 'Europe Higher Study', emoji: '🌍', current: 45000, target: 500000, color: 'linear-gradient(90deg, #00f0ff, #7a00ff)' },
        { id: 'g2', title: 'Tech Business Capital', emoji: '🚀', current: 12000, target: 100000, color: 'linear-gradient(90deg, #ff007a, #ffaa00)' },
        { id: 'g3', title: 'Emergency Fund', emoji: '🛡️', current: 10000, target: 20000, color: 'linear-gradient(90deg, #00ff88, #00b3ff)' }
    ],
    transactions: [
        { id: 'tx1', type: 'expense', category: 'housing', title: 'House Rent', amount: 4500, date: new Date().toISOString(), tag: 'Housing' },
        { id: 'tx2', type: 'expense', category: 'transport', title: 'Cycle Repair', amount: 800, date: new Date().toISOString(), tag: 'Transport' }
    ]
};

let FinanceState = JSON.parse(localStorage.getItem('LifeRouterFinanceState')) || defaultFinanceState;

if (!Array.isArray(FinanceState.goals)) {
    FinanceState.goals = defaultFinanceState.goals;
    saveFinanceState();
}

function saveFinanceState() {
    localStorage.setItem('LifeRouterFinanceState', JSON.stringify(FinanceState));
    renderDashboard();
    renderTransactions('all');
    renderSpendingBreakdown();
}

// 2. DOM CACHING
const DOM = {
    lockScreen: document.getElementById('finance-lock-screen'),
    unlockForm: document.getElementById('vault-unlock-form'),
    pinInput: document.getElementById('vault-pin'),
    
    monthFilter: document.getElementById('month-filter'),
    categoryList: document.getElementById('category-list-container'),
    goalList: document.getElementById('goal-list-container'),
    
    modalGoal: document.getElementById('modal-goal'),
    formGoal: document.getElementById('form-goal'),
    btnAddGoal: document.getElementById('btn-add-goal'),
    colorOptions: document.querySelectorAll('.color-option'),
    
    modalExpense: document.getElementById('modal-add-expense'),
    formExpense: document.getElementById('form-add-expense'),
    btnOpenExpense: document.getElementById('btn-open-expense'),
    txContainer: document.getElementById('tx-container'),
    
    modalIncome: document.getElementById('modal-add-income'),
    formIncome: document.getElementById('form-add-income'),
    btnOpenIncome: document.getElementById('btn-open-income'),
    
    modalLend: document.getElementById('modal-lend-borrow'),
    formLend: document.getElementById('form-lend-borrow'),
    btnOpenLend: document.getElementById('btn-open-lend')
};

// 3. VAULT LOGIC
DOM.unlockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (DOM.pinInput.value === FinanceState.vaultPin) {
        DOM.lockScreen.style.opacity = '0';
        setTimeout(() => { DOM.lockScreen.style.display = 'none'; initDashboard(); }, 600);
    } else {
        document.querySelector('.lock-box').classList.add('shake');
        setTimeout(() => document.querySelector('.lock-box').classList.remove('shake'), 400);
    }
});

// 4. GOALS LOGIC (CRUD)
function renderGoals() {
    DOM.goalList.innerHTML = '';
    FinanceState.goals.forEach(goal => {
        const percent = Math.min((goal.current / goal.target) * 100, 100);
        const html = `
            <div class="goal-item">
                <div class="goal-header-top">
                    <div class="goal-title-box">
                        <span class="goal-emoji">${goal.emoji}</span>
                        <h4>${goal.title}</h4>
                    </div>
                    <div class="goal-actions">
                        <button class="btn-icon" onclick="editGoal('${goal.id}')">✏️</button>
                        <button class="btn-icon delete" onclick="deleteGoal('${goal.id}')">🗑️</button>
                    </div>
                </div>
                <div class="goal-info" style="margin-top: 0.3rem;">
                    <span style="opacity:0">spacer</span>
                    <span class="goal-amount">৳ ${goal.current.toLocaleString()} / ৳ ${goal.target.toLocaleString()}</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${percent}%; background: ${goal.color};"></div>
                </div>
            </div>
        `;
        DOM.goalList.insertAdjacentHTML('beforeend', html);
    });
}

DOM.btnAddGoal.addEventListener('click', () => {
    DOM.formGoal.reset();
    document.getElementById('goal-id').value = '';
    document.getElementById('goal-modal-title').textContent = 'Create Savings Goal';
    DOM.modalGoal.classList.add('active');
});

DOM.colorOptions.forEach(opt => {
    opt.addEventListener('click', (e) => {
        DOM.colorOptions.forEach(o => o.classList.remove('selected'));
        e.target.classList.add('selected');
    });
});

DOM.formGoal.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('goal-id').value;
    const emoji = document.getElementById('goal-emoji').value;
    const title = document.getElementById('goal-title').value;
    const current = parseFloat(document.getElementById('goal-current').value);
    const target = parseFloat(document.getElementById('goal-target').value);
    const color = document.querySelector('.color-option.selected').getAttribute('data-color');
    
    if (id) {
        const goalIndex = FinanceState.goals.findIndex(g => g.id === id);
        FinanceState.goals[goalIndex] = { id, emoji, title, current, target, color };
    } else {
        FinanceState.goals.push({ id: 'g' + Date.now(), emoji, title, current, target, color });
    }
    
    saveFinanceState();
    DOM.modalGoal.classList.remove('active');
});

window.editGoal = function(id) {
    const goal = FinanceState.goals.find(g => g.id === id);
    if(goal) {
        document.getElementById('goal-id').value = goal.id;
        document.getElementById('goal-emoji').value = goal.emoji;
        document.getElementById('goal-title').value = goal.title;
        document.getElementById('goal-current').value = goal.current;
        document.getElementById('goal-target').value = goal.target;
        
        DOM.colorOptions.forEach(o => o.classList.remove('selected'));
        const colorOpt = Array.from(DOM.colorOptions).find(o => o.getAttribute('data-color') === goal.color);
        if(colorOpt) colorOpt.classList.add('selected');
        
        document.getElementById('goal-modal-title').textContent = 'Update Goal';
        DOM.modalGoal.classList.add('active');
    }
}

window.deleteGoal = function(id) {
    if(confirm('Are you sure you want to delete this savings goal?')) {
        FinanceState.goals = FinanceState.goals.filter(g => g.id !== id);
        saveFinanceState();
    }
}

// 5. 12-MONTH SPENDING BREAKDOWN LOGIC
function populateMonthDropdown() {
    DOM.monthFilter.innerHTML = '';
    const today = new Date();
    for (let i = 0; i < 12; i++) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthStr = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        const valueStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        DOM.monthFilter.options.add(new Option(monthStr, valueStr));
    }
}

function renderSpendingBreakdown() {
    const selectedMonth = DOM.monthFilter.value; 
    const expenses = FinanceState.transactions.filter(tx => {
        return tx.type === 'expense' && tx.date.startsWith(selectedMonth);
    });

    const totals = {};
    expenses.forEach(tx => {
        totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
    });

    DOM.categoryList.innerHTML = '';

    if (Object.keys(totals).length === 0) {
        DOM.categoryList.innerHTML = '<p style="color: #666; text-align: center; margin-top: 1rem;">No expenses found for this month.</p>';
        return;
    }

    const sortedCats = Object.keys(totals).sort((a,b) => totals[b] - totals[a]);
    const maxAmount = totals[sortedCats[0]];

    const catMeta = {
        housing: { icon: '🏠', color: '#ffaa00', bg: 'rgba(255, 170, 0, 0.1)' },
        transport: { icon: '🚲', color: '#00f0ff', bg: 'rgba(0, 240, 255, 0.1)' },
        food: { icon: '🍔', color: '#ff3366', bg: 'rgba(255, 51, 102, 0.1)' },
        education: { icon: '📚', color: '#7a00ff', bg: 'rgba(122, 0, 255, 0.1)' },
        other: { icon: '📦', color: '#a0a0a0', bg: 'rgba(255, 255, 255, 0.1)' }
    };

    sortedCats.forEach(cat => {
        const amount = totals[cat];
        const pct = (amount / maxAmount) * 100;
        const meta = catMeta[cat] || catMeta.other;
        const title = cat.charAt(0).toUpperCase() + cat.slice(1);

        const html = `
            <div class="cat-row">
                <div class="cat-icon" style="background: ${meta.bg}; color: ${meta.color};">${meta.icon}</div>
                <div class="cat-details">
                    <p>${title}</p>
                    <div class="cat-bar-bg"><div class="cat-bar-fill" style="width: ${pct}%; background: ${meta.color};"></div></div>
                </div>
                <span class="cat-value">৳ ${amount.toLocaleString()}</span>
            </div>
        `;
        DOM.categoryList.insertAdjacentHTML('beforeend', html);
    });
}

DOM.monthFilter.addEventListener('change', renderSpendingBreakdown);

// 6. MAIN TRANSACTIONS & DASHBOARD
function renderDashboard() {
    let totalIncome = 0, totalExpense = 0, totalLent = 0;
    const currMonthStr = new Date().toISOString().slice(0, 7);

    FinanceState.transactions.forEach(tx => {
        const isCurrentMonth = tx.date.startsWith(currMonthStr);
        if (tx.type === 'income' && isCurrentMonth) totalIncome += tx.amount;
        if (tx.type === 'expense' && isCurrentMonth) totalExpense += tx.amount;
        if (tx.type === 'lent') totalLent += tx.amount;
    });

    document.getElementById('display-total-balance').textContent = FinanceState.balances.totalAvailable.toLocaleString('en-IN', {minimumFractionDigits:2});
    document.getElementById('display-monthly-income').textContent = `৳ ${totalIncome.toLocaleString()}`;
    document.getElementById('display-monthly-expense').textContent = `৳ ${totalExpense.toLocaleString()}`;
    document.getElementById('display-total-lent').textContent = `৳ ${totalLent.toLocaleString()}`;
    renderGoals();
}

function renderTransactions(filterType = 'all') {
    DOM.txContainer.innerHTML = '';
    const sortedTx = [...FinanceState.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedTx.forEach(tx => {
        if (filterType !== 'all' && tx.type !== filterType) return;
        
        let iconSvg, bgClass, amountClass, sign;
        if (tx.type === 'expense') {
            iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`;
            bgClass = 'expense-bg'; amountClass = 'negative'; sign = '-';
        } else if (tx.type === 'income') {
            iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>`;
            bgClass = 'income-bg'; amountClass = 'positive'; sign = '+';
        } else {
            iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>`;
            bgClass = 'lend-bg'; amountClass = 'pending'; sign = '-';
        }

        const dateFormatted = new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        
        const txHTML = `
            <div class="master-trans-item">
                <div class="trans-icon-box ${bgClass}">${iconSvg}</div>
                <div class="trans-info-main">
                    <h4>${tx.title}</h4>
                    <div class="trans-meta">
                        <span class="tag ${tx.type === 'income' ? 'success-tag' : (tx.type === 'lent' ? 'warning-tag' : '')}">${tx.tag}</span>
                        <span class="date">${dateFormatted}</span>
                    </div>
                </div>
                <div class="trans-amount-box">
                    <span class="amount ${amountClass}">${sign} ৳ ${tx.amount.toLocaleString()}</span>
                    <button class="btn-icon" onclick="deleteTransaction('${tx.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
            </div>
        `;
        DOM.txContainer.insertAdjacentHTML('beforeend', txHTML);
    });
}

window.deleteTransaction = function(txId) {
    if(confirm("Are you sure you want to delete this transaction? Balance will be adjusted.")) {
        const txIndex = FinanceState.transactions.findIndex(t => t.id === txId);
        if(txIndex > -1) {
            const tx = FinanceState.transactions[txIndex];
            if(tx.type === 'expense' || tx.type === 'lent') FinanceState.balances.totalAvailable += tx.amount;
            else if (tx.type === 'income') FinanceState.balances.totalAvailable -= tx.amount;
            
            FinanceState.transactions.splice(txIndex, 1);
            saveFinanceState();
        }
    }
}

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const filterText = e.target.textContent.toLowerCase();
        let filterType = 'all';
        if (filterText.includes('income')) filterType = 'income';
        if (filterText.includes('expense')) filterType = 'expense';
        if (filterText.includes('lent')) filterType = 'lent';
        renderTransactions(filterType);
    });
});

// MODAL BINDINGS & FORM SUBMISSIONS
DOM.btnOpenExpense.addEventListener('click', () => DOM.modalExpense.classList.add('active'));
DOM.btnOpenIncome.addEventListener('click', () => DOM.modalIncome.classList.add('active'));
DOM.btnOpenLend.addEventListener('click', () => DOM.modalLend.classList.add('active'));

document.querySelectorAll('.btn-close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => e.target.closest('.modal-overlay').classList.remove('active'));
});

// Expense Logic
DOM.formExpense.addEventListener('submit', (e) => {
    e.preventDefault(); // This prevents page reload!
    const amount = parseFloat(e.target.querySelector('input[type="number"]').value);
    const category = e.target.querySelector('select').value;
    const title = e.target.querySelectorAll('input[type="text"]')[0].value;
    const date = e.target.querySelector('input[type="date"]').value;
    
    FinanceState.transactions.push({ id: 'tx' + Date.now(), type: 'expense', category, title, amount, date: new Date(date).toISOString(), tag: category.charAt(0).toUpperCase() + category.slice(1) });
    FinanceState.balances.totalAvailable -= amount;
    saveFinanceState();
    DOM.modalExpense.classList.remove('active');
    e.target.reset();
});

// Income Logic (FIXED)
DOM.formIncome.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevents page reload
    const amount = parseFloat(e.target.querySelector('input[type="number"]').value);
    const source = e.target.querySelector('select').value;
    const title = e.target.querySelectorAll('input[type="text"]')[0].value;
    const autoAllocateCheckbox = e.target.querySelector('input[type="checkbox"]');
    
    FinanceState.transactions.push({ id: 'tx' + Date.now(), type: 'income', category: source, title, amount, date: new Date().toISOString(), tag: source.charAt(0).toUpperCase() + source.slice(1) });
    FinanceState.balances.totalAvailable += amount;
    
    // Auto-allocate 20% to Europe Fund if checked
    if (autoAllocateCheckbox && autoAllocateCheckbox.checked) {
        const europeGoal = FinanceState.goals.find(g => g.title.toLowerCase().includes('europe'));
        if (europeGoal) {
            const savingsAmount = amount * 0.20;
            europeGoal.current += savingsAmount;
            alert(`Successfully auto-allocated ৳ ${savingsAmount} (20%) to your ${europeGoal.title} Fund!`);
        }
    }
    
    saveFinanceState();
    DOM.modalIncome.classList.remove('active');
    e.target.reset();
});

// Lend/Borrow Toggle Buttons
const loanToggles = document.querySelectorAll('.loan-type-toggle .toggle-btn');
loanToggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
        loanToggles.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const isLent = e.target.textContent.includes('Lent');
        document.querySelector('#form-lend-borrow button[type="submit"]').textContent = isLent ? 'Log Transfer (Deduct)' : 'Log Transfer (Add)';
    });
});

// Lend/Borrow Logic (FIXED)
DOM.formLend.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevents page reload
    const amount = parseFloat(e.target.querySelector('input[type="number"]').value);
    const person = e.target.querySelectorAll('input[type="text"]')[0].value;
    const isLent = document.querySelector('.toggle-btn.active').textContent.includes('Lent');
    
    const newTx = {
        id: 'tx' + Date.now(),
        type: isLent ? 'lent' : 'income',
        category: 'loan',
        title: isLent ? `Lent to ${person}` : `Borrowed from ${person}`,
        amount: amount,
        date: new Date().toISOString(),
        tag: isLent ? 'Dhar Dewa' : 'Dhar Newa'
    };
    
    FinanceState.transactions.push(newTx);
    if (isLent) FinanceState.balances.totalAvailable -= amount;
    else FinanceState.balances.totalAvailable += amount;
    
    saveFinanceState();
    DOM.modalLend.classList.remove('active');
    e.target.reset();
});

// Initialization
function initDashboard() {
    populateMonthDropdown();
    renderDashboard();
    renderTransactions('all');
    renderSpendingBreakdown();
}