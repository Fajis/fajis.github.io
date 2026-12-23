// Financial tools page. Markup comes from _data/tools.yml; this file wires up
// opening tools, the calculators and the budget planner.
// Uses $, $$ and storage from main.js, which loads first.

(function () {
    const CURRENCIES = [
        { code: 'USD', name: 'United States Dollar', country: 'United States' },
        { code: 'EUR', name: 'Euro', country: 'Eurozone / Europe' },
        { code: 'GBP', name: 'British Pound Sterling', country: 'United Kingdom' },
        { code: 'JPY', name: 'Japanese Yen', country: 'Japan' },
        { code: 'INR', name: 'Indian Rupee', country: 'India' },
        { code: 'BHD', name: 'Bahraini Dinar', country: 'Bahrain' },
        { code: 'AED', name: 'United Arab Emirates Dirham', country: 'UAE / Emirates' },
        { code: 'SAR', name: 'Saudi Riyal', country: 'Saudi Arabia' },
        { code: 'KWD', name: 'Kuwaiti Dinar', country: 'Kuwait' },
        { code: 'OMR', name: 'Omani Rial', country: 'Oman' },
        { code: 'QAR', name: 'Qatari Rial', country: 'Qatar' },
        { code: 'AUD', name: 'Australian Dollar', country: 'Australia' },
        { code: 'CAD', name: 'Canadian Dollar', country: 'Canada' },
        { code: 'CHF', name: 'Swiss Franc', country: 'Switzerland' },
        { code: 'CNY', name: 'Chinese Yuan', country: 'China' },
        { code: 'SGD', name: 'Singapore Dollar', country: 'Singapore' },
        { code: 'NZD', name: 'New Zealand Dollar', country: 'New Zealand' },
        { code: 'HKD', name: 'Hong Kong Dollar', country: 'Hong Kong' },
        { code: 'MYR', name: 'Malaysian Ringgit', country: 'Malaysia' },
        { code: 'THB', name: 'Thai Baht', country: 'Thailand' },
        { code: 'IDR', name: 'Indonesian Rupiah', country: 'Indonesia' },
        { code: 'PHP', name: 'Philippine Peso', country: 'Philippines' },
        { code: 'PKR', name: 'Pakistani Rupee', country: 'Pakistan' },
        { code: 'BDT', name: 'Bangladeshi Taka', country: 'Bangladesh' },
        { code: 'LKR', name: 'Sri Lankan Rupee', country: 'Sri Lanka' }
    ];
    const BUDGET_STORAGE_KEY = 'pishukkan_budget';
    const GOLD_STORAGE_KEY = 'pishukkan_gold_currency';
    const GOLD_UNIT_STORAGE_KEY = 'pishukkan_gold_unit';
    const GOLD_KARAT_STORAGE_KEY = 'pishukkan_gold_karat';
    const GOLD_MODE_STORAGE_KEY = 'pishukkan_gold_mode';
    const GOLD_RANGE_STORAGE_KEY = 'pishukkan_gold_range';
    const GOLD_JEWEL_STORAGE_KEY = 'pishukkan_gold_jewellery';
    const GOLD_SPOT_URL = 'https://api.gold-api.com/price/XAU';
    const KERALA_GOLD_URL = '/assets/data/kerala-gold.json';
    const KERALA_GOLD_FALLBACK_URL = 'https://ponn.in/kerala_gold_rate_today.json';
    const FX_FALLBACK_URL = 'https://open.er-api.com/v6/latest/USD';
    const TV_XAU_CURRENCIES = new Set([
        'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY',
        'INR', 'AED', 'SAR', 'SGD', 'NZD', 'HKD', 'MYR', 'THB', 'IDR', 'PHP'
    ]);
    const TROY_OUNCE_GRAMS = 31.1034768;
    const GOLD_UNITS = {
        gram: { grams: 1, label: 'gram' },
        pavan: { grams: 8, label: 'pavan' },
        tola: { grams: 11.6638038, label: 'tola' },
        oz: { grams: TROY_OUNCE_GRAMS, label: 'troy oz' },
        kg: { grams: 1000, label: 'kg' }
    };
    const RATES_URL = code => `https://www.floatrates.com/daily/${code}.json`;

    // ---------- Shared helpers ----------

    function formatCurrency(value) {
        if (isNaN(value)) return '0.000';
        return value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    }

    // Number from an input by id; empty or invalid counts as 0
    function readNumber(id) {
        const value = parseFloat(document.getElementById(id)?.value);
        return isNaN(value) ? 0 : value;
    }

    // Total months from the <prefix>Years and <prefix>Months fields
    function readMonths(prefix) {
        return readNumber(`${prefix}Years`) * 12 + readNumber(`${prefix}Months`);
    }

    // Write each { elementId: number } to the page with a short fade-in
    function showResults(results) {
        Object.entries(results).forEach(([id, value]) => {
            const output = document.getElementById(id);
            output.textContent = formatCurrency(value);
            output.style.opacity = 0;
            setTimeout(() => {
                output.style.transition = 'opacity 0.5s';
                output.style.opacity = 1;
            }, 50);
        });
    }

    // ---------- Calculators ----------
    // Each returns { elementId: value } to show, or null when inputs are incomplete.

    const calculators = {
        emi() {
            const loan = readNumber('loanAmount');
            const yearlyRate = readNumber('interestRate');
            const months = readMonths('loanTenure');
            if (months <= 0) return null;

            let emi;
            if (yearlyRate === 0) {
                emi = loan / months;
            } else {
                const rate = yearlyRate / 12 / 100;
                emi = (loan * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1);
            }
            return { monthlyEMI: emi, totalPayment: emi * months, totalInterest: emi * months - loan };
        },

        sip() {
            const monthly = readNumber('sipAmount');
            const yearlyRate = readNumber('sipRate');
            const months = readMonths('sipTenure');
            if (months <= 0) return null;

            let total;
            if (yearlyRate === 0) {
                total = monthly * months;
            } else {
                const rate = yearlyRate / 12 / 100;
                total = monthly * ((Math.pow(1 + rate, months) - 1) / rate) * (1 + rate);
            }
            const invested = monthly * months;
            return { sipTotal: total, sipInvested: invested, sipReturns: total - invested };
        },

        lumpsum() {
            const investment = readNumber('lumpsumAmount');
            const yearlyRate = readNumber('lumpsumRate');
            const years = readMonths('lumpsumTenure') / 12;
            if (investment <= 0) return null;

            // A = P (1 + r)^years, compounded yearly
            const total = investment * Math.pow(1 + yearlyRate / 100, years);
            return { lumpsumTotal: total, lumpsumInvested: investment, lumpsumReturns: total - investment };
        },

        goal() {
            const target = readNumber('goalTarget');
            const yearlyRate = readNumber('goalRate');
            const months = readMonths('goalTenure');
            if (months <= 0 || target <= 0) return null;

            let monthly;
            if (yearlyRate === 0) {
                monthly = target / months;
            } else {
                const rate = yearlyRate / 12 / 100;
                // SIP formula solved for the monthly amount
                monthly = target / ((Math.pow(1 + rate, months) - 1) * (1 + rate) / rate);
            }
            return { goalSIP: monthly };
        },

        affordability() {
            const emi = readNumber('affordEMI');
            const yearlyRate = readNumber('affordRate');
            const months = readMonths('affordTenure');
            if (months <= 0 || emi <= 0) return null;

            let principal;
            if (yearlyRate === 0) {
                principal = emi * months;
            } else {
                const rate = yearlyRate / 12 / 100;
                // EMI formula solved for the loan amount
                principal = emi * (Math.pow(1 + rate, months) - 1) / (rate * Math.pow(1 + rate, months));
            }
            const totalPayment = emi * months;
            return { affordLoan: principal, affordTotal: totalPayment, affordInterest: totalPayment - principal };
        }
    };

    function initCalculators() {
        $$('form[data-calculate]').forEach(form => {
            const calculate = calculators[form.dataset.calculate];
            form.addEventListener('submit', e => {
                e.preventDefault();
                const results = calculate();
                if (results) showResults(results);
            });
        });
    }

    // ---------- Opening and closing tools ----------

    function initToolNavigation() {
        const dashboard = $('#toolsDashboard');
        if (!dashboard) return;

        function showView(view) {
            $$('.tool-view').forEach(v => {
                v.style.display = v === view ? 'block' : 'none';
            });
            dashboard.style.display = view ? 'none' : 'grid';
            if (view) {
                view.dispatchEvent(new CustomEvent('tool:open'));
            }
        }

        function openFromHash() {
            const id = window.location.hash.slice(1);
            if (!id) return;
            const target = document.getElementById(id);
            if (target && target.classList.contains('tool-view')) {
                showView(target);
            }
        }

        $$('[data-open-tool]').forEach(button => {
            button.addEventListener('click', () => {
                showView(document.getElementById(button.dataset.openTool));
                window.scrollTo(0, 0);
            });
        });
        $$('[data-close-tool]').forEach(button => {
            button.addEventListener('click', () => {
                if (window.location.hash) {
                    history.replaceState(null, '', window.location.pathname);
                }
                showView(null);
            });
        });

        openFromHash();
        window.addEventListener('hashchange', openFromHash);
    }

    // ---------- Searchable currency picker ----------

    function initCurrencyPicker(container, onSelect) {
        const trigger = $('.searchable-select-trigger', container);
        const dropdown = $('.searchable-select-dropdown', container);
        const search = $('.search-input-wrapper input', container);
        const list = $('.select-options-list', container);

        function renderOptions(filter = '') {
            const query = filter.toLowerCase();
            const matches = CURRENCIES.filter(c =>
                c.code.toLowerCase().includes(query) ||
                c.name.toLowerCase().includes(query) ||
                c.country.toLowerCase().includes(query));

            list.replaceChildren(...matches.map(currency => {
                const option = document.createElement('li');
                option.className = 'select-option';
                option.classList.toggle('selected', trigger.value === currency.code);

                const code = document.createElement('span');
                code.className = 'currency-code';
                code.textContent = currency.code;
                const name = document.createElement('span');
                name.className = 'currency-name';
                name.textContent = `${currency.country} — ${currency.name}`;
                option.append(code, name);

                option.addEventListener('click', () => {
                    trigger.value = currency.code;
                    dropdown.classList.remove('active');
                    onSelect(currency.code);
                });
                return option;
            }));
        }

        trigger.addEventListener('click', e => {
            e.stopPropagation();
            dropdown.classList.toggle('active');
            if (dropdown.classList.contains('active')) {
                search.value = '';
                renderOptions();
                search.focus();
            }
        });
        search.addEventListener('input', () => renderOptions(search.value));
        search.addEventListener('click', e => e.stopPropagation());
        document.addEventListener('click', () => dropdown.classList.remove('active'));
    }

    // ---------- Budget planner ----------

    function initBudget() {
        const tool = $('#budgetTool');
        if (!tool) return;

        const baseInput = $('#budgetCurrencyName');
        const foreignInput = $('#foreignCurrencyName');
        const rateInput = $('#budgetExchangeRate');
        const lists = { income: $('#incomeList'), expenses: $('#expenseList') };
        const placeholders = { incomeList: 'Source', expenseList: 'Expense' };

        const baseCurrency = () => baseInput.value.trim();
        const foreignCurrency = () => foreignInput.value.trim();

        // Fill a currency <select> with the two chosen currencies
        function setCurrencyOptions(select, value) {
            const options = [baseCurrency(), foreignCurrency()].map(code => new Option(code, code));
            select.replaceChildren(...options);
            select.value = value === foreignCurrency() ? foreignCurrency() : baseCurrency();
        }

        // One income or expense row. The first default rows cannot be removed.
        function createRow(listId, { source = '', amount = '0', currency = '' } = {}, removable = true) {
            const placeholder = placeholders[listId];
            const row = document.createElement('div');
            row.className = 'budget-item';

            const sourceInput = Object.assign(document.createElement('input'), {
                type: 'text', className: 'source-input', value: source, placeholder
            });
            sourceInput.setAttribute('aria-label', placeholder);

            const amountInput = Object.assign(document.createElement('input'), {
                type: 'number', className: 'amount-input', value: amount, placeholder: 'Amount'
            });
            amountInput.setAttribute('aria-label', 'Amount');

            const currencySelect = Object.assign(document.createElement('select'), { className: 'currency-input' });
            currencySelect.setAttribute('aria-label', 'Currency');
            setCurrencyOptions(currencySelect, currency);

            const removeButton = Object.assign(document.createElement('button'), {
                type: 'button', className: 'remove-btn', textContent: '×'
            });
            if (removable) {
                removeButton.setAttribute('aria-label', 'Remove row');
                removeButton.addEventListener('click', () => {
                    row.remove();
                    calculate();
                });
            } else {
                removeButton.classList.add('invisible');
                removeButton.setAttribute('aria-hidden', 'true');
                removeButton.tabIndex = -1;
            }

            row.append(sourceInput, amountInput, currencySelect, removeButton);
            document.getElementById(listId).append(row);
        }

        function readRows(list) {
            return $$('.budget-item', list).map(row => ({
                source: $('.source-input', row).value,
                amount: $('.amount-input', row).value,
                currency: $('.currency-input', row).value
            }));
        }

        // Amount of a row in the main currency (rate = 1 main = X second)
        function toBase(row, rate) {
            const amount = parseFloat(row.amount) || 0;
            if (row.currency === foreignCurrency()) return rate !== 0 ? amount / rate : 0;
            return amount;
        }

        function save() {
            storage.set(BUDGET_STORAGE_KEY, JSON.stringify({
                baseCurrency: baseInput.value,
                foreignCurrency: foreignInput.value,
                exchangeRate: rateInput.value,
                income: readRows(lists.income),
                expenses: readRows(lists.expenses)
            }));
        }

        function calculate() {
            const rate = parseFloat(rateInput.value) || 0;
            const base = baseCurrency();
            const foreign = foreignCurrency();
            const sum = rows => rows.reduce((total, row) => total + toBase(row, rate), 0);
            const sumByCurrency = (rows, code) => rows.reduce(
                (total, row) => (row.currency === code ? total + (parseFloat(row.amount) || 0) : total),
                0
            );

            const incomeRows = readRows(lists.income);
            const expenseRows = readRows(lists.expenses);
            const income = sum(incomeRows);
            const expenses = sum(expenseRows);
            const savings = income - expenses;
            const withCode = value => `${formatCurrency(value)} ${base}`;

            $('#totalIncome').textContent = withCode(income);
            $('#totalExpenses').textContent = withCode(expenses);
            const savingsOutput = $('#totalSavings');
            savingsOutput.textContent = withCode(savings);
            savingsOutput.classList.toggle('is-negative', savings < 0);

            const incomeSplitEl = $('#incomeSplit');
            const expenseSplitEl = $('#expenseSplit');
            const savingsSecondEl = $('#savingsSecond');
            const showSplit = base !== foreign;

            if (incomeSplitEl) {
                incomeSplitEl.hidden = !showSplit;
                if (showSplit) {
                    const incBase = sumByCurrency(incomeRows, base);
                    const incForeign = sumByCurrency(incomeRows, foreign);
                    incomeSplitEl.textContent = `${formatCurrency(incBase)} ${base} · ${formatCurrency(incForeign)} ${foreign}`;
                }
            }
            if (expenseSplitEl) {
                expenseSplitEl.hidden = !showSplit;
                if (showSplit) {
                    const expBase = sumByCurrency(expenseRows, base);
                    const expForeign = sumByCurrency(expenseRows, foreign);
                    expenseSplitEl.textContent = `${formatCurrency(expBase)} ${base} · ${formatCurrency(expForeign)} ${foreign}`;
                }
            }
            if (savingsSecondEl) {
                savingsSecondEl.hidden = !showSplit;
                if (showSplit) {
                    savingsSecondEl.textContent = `≈ ${formatCurrency(savings * rate)} ${foreign}`;
                }
            }
            save();
        }

        function refreshCurrencyOptions() {
            $$('.currency-input', tool).forEach(select => setCurrencyOptions(select, select.value));
        }

        async function updateExchangeRate() {
            const base = baseCurrency().toLowerCase();
            const target = foreignCurrency().toLowerCase();
            refreshCurrencyOptions();

            if (base === target) {
                rateInput.value = (1).toFixed(6);
                calculate();
                return;
            }

            try {
                const response = await fetch(RATES_URL(base));
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const rates = await response.json();
                const rate = parseFloat(rates[target]?.rate);
                if (!isNaN(rate)) rateInput.value = rate.toFixed(6);
            } catch (error) {
                console.error('Exchange rate error:', error);
            }
            calculate();
        }

        function load() {
            let saved = null;
            try {
                saved = JSON.parse(storage.get(BUDGET_STORAGE_KEY));
            } catch (e) { /* ignore broken data */ }

            if (saved) {
                baseInput.value = saved.baseCurrency;
                foreignInput.value = saved.foreignCurrency;
                rateInput.value = saved.exchangeRate;
                saved.income.forEach(row => createRow('incomeList', row));
                saved.expenses.forEach(row => createRow('expenseList', row));
            } else {
                createRow('incomeList', { source: 'Salary' }, false);
                createRow('expenseList', { source: 'Rent' }, false);
            }
        }

        // Any edit inside the planner updates the totals
        tool.addEventListener('input', calculate);
        tool.addEventListener('change', calculate);

        $$('[data-add-row]', tool).forEach(button => {
            button.addEventListener('click', () => {
                createRow(button.dataset.addRow);
                calculate();
            });
        });

        initCurrencyPicker($('#baseCurrencySelect'), updateExchangeRate);
        initCurrencyPicker($('#secondaryCurrencySelect'), updateExchangeRate);

        load();
        calculate();
        updateExchangeRate();
    }

    async function fetchUsdRate(target) {
        if (target === 'USD') return 1;
        try {
            const res = await fetch(RATES_URL('usd'));
            if (res.ok) {
                const rates = await res.json();
                const rate = parseFloat(rates[target.toLowerCase()]?.rate);
                if (!isNaN(rate)) return rate;
            }
        } catch (e) { /* fall through to backup FX API */ }

        const fallbackRes = await fetch(FX_FALLBACK_URL);
        if (!fallbackRes.ok) throw new Error(`FX HTTP ${fallbackRes.status}`);
        const fallbackData = await fallbackRes.json();
        const rate = parseFloat(fallbackData.rates?.[target]);
        if (isNaN(rate)) throw new Error(`Missing rate for ${target}`);
        return rate;
    }

    // ---------- Gold price tracker ----------

    function initGold() {
        const tool = $('#goldTool');
        if (!tool) return;

        const currencyInput = $('#goldCurrencyName');
        const unitSelect = $('#goldUnitSelect');
        const karatSelect = $('#goldKaratSelect');
        const refreshBtn = $('#goldRefreshBtn');
        const statusEl = $('#goldStatus');
        const chartWrap = $('#goldChartWrap');
        const primaryLabel = $('#goldPrimaryLabel');
        const unitTags = $$('.gold-unit-tag', tool);
        const tabGlobal = $('#goldTabGlobal');
        const tabKerala = $('#goldTabKerala');
        const jewelBox = $('#goldJewelleryBox');
        const jewelGramsInput = $('#goldJewelGrams');
        const jewelUnitSelect = $('#goldJewelUnit');
        const jewelKaratSelect = $('#goldJewelKarat');
        const jewelMakingInput = $('#goldJewelMaking');
        const jewelTaxInput = $('#goldJewelTax');
        const jewelExtraInput = $('#goldJewelExtra');
        let goldMode = storage.get(GOLD_MODE_STORAGE_KEY) === 'global' ? 'global' : 'kerala';
        let lastChartKey = '';
        let lastSpotUsd = null;
        let lastFxRate = null;
        let lastCurrency = 'USD';
        let lastKeralaData = null;
        let keralaRange = ['daily', 'monthly', 'yearly'].includes(storage.get(GOLD_RANGE_STORAGE_KEY)) ? storage.get(GOLD_RANGE_STORAGE_KEY) : 'daily';

        function renderJewelleryEstimate(perGramMap, fmt) {
            if (!jewelGramsInput) return;
            const qty = Math.max(parseFloat(jewelGramsInput.value) || 0, 0);
            const jUnitKey = jewelUnitSelect && GOLD_UNITS[jewelUnitSelect.value] ? jewelUnitSelect.value : 'gram';
            const jUnit = GOLD_UNITS[jUnitKey];
            const jKarat = jewelKaratSelect && ['24', '22', '21', '18'].includes(jewelKaratSelect.value) ? jewelKaratSelect.value : '22';
            const grams = qty * jUnit.grams;
            const makingPct = Math.max(parseFloat(jewelMakingInput.value) || 0, 0);
            const taxPct = Math.max(parseFloat(jewelTaxInput.value) || 0, 0);
            const extra = Math.max(parseFloat(jewelExtraInput.value) || 0, 0);
            const perGram = perGramMap[jKarat] || 0;

            const base = perGram * grams;
            const makingVal = base * (makingPct / 100);
            const taxVal = (base + makingVal + extra) * (taxPct / 100);
            const total = base + makingVal + extra + taxVal;

            $('#goldJewelKaratTag').textContent = `${jKarat}K`;
            $('#goldJewelBase').textContent = fmt(base);
            $('#goldJewelMakingVal').textContent = fmt(makingVal);
            $('#goldJewelTaxVal').textContent = fmt(taxVal);
            $('#goldJewelTotal').textContent = fmt(total);
            $('#goldJewelSummary').textContent = qty > 0 ? `${jKarat}K · ${qty} ${jUnit.label} · ${fmt(total)}` : '—';

            storage.set(GOLD_JEWEL_STORAGE_KEY, JSON.stringify({
                qty: jewelGramsInput.value,
                unit: jUnitKey,
                karat: jKarat,
                making: jewelMakingInput.value,
                tax: jewelTaxInput.value,
                extra: jewelExtraInput.value,
                open: jewelBox ? jewelBox.open : false
            }));
        }

        function setGoldMode(mode) {
            goldMode = mode === 'kerala' ? 'kerala' : 'global';
            storage.set(GOLD_MODE_STORAGE_KEY, goldMode);
            if (tabGlobal && tabKerala) {
                const isKerala = goldMode === 'kerala';
                tabGlobal.classList.toggle('is-active', !isKerala);
                tabGlobal.setAttribute('aria-selected', String(!isKerala));
                tabKerala.classList.toggle('is-active', isKerala);
                tabKerala.setAttribute('aria-selected', String(isKerala));
            }
            if (goldMode === 'kerala') {
                currencyInput.value = 'INR';
                currencyInput.disabled = true;
            } else {
                currencyInput.disabled = false;
                const savedCur = storage.get(GOLD_STORAGE_KEY);
                if (savedCur && CURRENCIES.some(c => c.code === savedCur)) {
                    currencyInput.value = savedCur;
                }
            }
        }

        function renderPrices() {
            const unitKey = GOLD_UNITS[unitSelect.value] ? unitSelect.value : 'gram';
            const unit = GOLD_UNITS[unitKey];
            const karatKey = karatSelect && ['24', '22', '21', '18'].includes(karatSelect.value) ? karatSelect.value : '24';
            storage.set(GOLD_UNIT_STORAGE_KEY, unitKey);
            storage.set(GOLD_KARAT_STORAGE_KEY, karatKey);

            primaryLabel.textContent = `${karatKey}K gold per ${unit.label}`;
            unitTags.forEach(tag => {
                tag.textContent = `per ${unit.label}`;
            });

            const fmt = value => `${formatCurrency(value)} ${lastCurrency}`;

            if (goldMode === 'kerala' && lastKeralaData && lastKeralaData.rates) {
                const r = lastKeralaData.rates;
                const priceFor = (entry, fallbackRatio) => {
                    if (entry && typeof entry.per_gram === 'number') {
                        return unitKey === 'pavan' && typeof entry.per_pavan === 'number'
                            ? entry.per_pavan
                            : entry.per_gram * unit.grams;
                    }
                    return r.k24.per_gram * fallbackRatio * unit.grams;
                };
                const price24 = priceFor(r.k24, 1);
                const price22 = priceFor(r.k22, 22 / 24);
                const price21 = priceFor(r.k21, 21 / 24);
                const price18 = priceFor(r.k18, 18 / 24);
                const map = { '24': price24, '22': price22, '21': price21, '18': price18 };

                $('#goldPrimaryPrice').textContent = fmt(map[karatKey]);
                $('#goldPrice24k').textContent = fmt(price24);
                $('#goldPrice22k').textContent = fmt(price22);
                $('#goldPrice21k').textContent = fmt(price21);
                $('#goldPrice18k').textContent = fmt(price18);
                renderJewelleryEstimate({
                    '24': price24 / unit.grams,
                    '22': price22 / unit.grams,
                    '21': price21 / unit.grams,
                    '18': price18 / unit.grams
                }, fmt);
                renderKeralaChart();
                return;
            }

            if (lastSpotUsd === null || lastFxRate === null) return;

            const perOunce = lastSpotUsd * lastFxRate;
            const perGram24 = perOunce / TROY_OUNCE_GRAMS;
            const price24 = perGram24 * unit.grams;
            const price22 = price24 * (22 / 24);
            const price21 = price24 * (21 / 24);
            const price18 = price24 * (18 / 24);
            const map = { '24': price24, '22': price22, '21': price21, '18': price18 };

            $('#goldPrimaryPrice').textContent = fmt(map[karatKey]);
            $('#goldPrice24k').textContent = fmt(price24);
            $('#goldPrice22k').textContent = fmt(price22);
            $('#goldPrice21k').textContent = fmt(price21);
            $('#goldPrice18k').textContent = fmt(price18);
            renderJewelleryEstimate({
                '24': perGram24,
                '22': perGram24 * (22 / 24),
                '21': perGram24 * (21 / 24),
                '18': perGram24 * (18 / 24)
            }, fmt);
        }

        function activeTheme() {
            const explicit = document.documentElement.dataset.theme;
            if (explicit === 'light' || explicit === 'dark') return explicit;
            return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
        }

        function chartSymbolFor(code) {
            if (code === 'USD' || !TV_XAU_CURRENCIES.has(code)) return 'OANDA:XAUUSD';
            return `FX_IDC:XAU${code}`;
        }

        function renderChartFallback(symbol) {
            const box = document.createElement('div');
            box.className = 'gold-chart-fallback';
            const msg = document.createElement('p');
            msg.textContent = 'Chart widget was blocked by browser privacy settings or failed to load.';
            const link = document.createElement('a');
            link.className = 'btn btn--outline';
            link.href = `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}`;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = `Open ${symbol} on TradingView ↗`;
            box.append(msg, link);
            chartWrap.replaceChildren(box);
        }

        function renderKeralaChart() {
            const unitKey = GOLD_UNITS[unitSelect.value] ? unitSelect.value : 'gram';
            const unit = GOLD_UNITS[unitKey];
            const karatKey = karatSelect && ['24', '22', '21', '18'].includes(karatSelect.value) ? karatSelect.value : '24';
            const history = (lastKeralaData && Array.isArray(lastKeralaData.history)) ? lastKeralaData.history : [];
            const chartKey = `kerala:${keralaRange}:${unitKey}:${karatKey}:${history.length}:${lastKeralaData?.rate_date || ''}`;
            if (lastChartKey === chartKey && chartWrap.childElementCount > 0) return;
            lastChartKey = chartKey;

            const wrap = document.createElement('div');
            wrap.className = 'kerala-chart';

            const head = document.createElement('div');
            head.className = 'kerala-chart-head';
            const title = document.createElement('span');
            title.textContent = `Kerala ${karatKey}K Retail History (per ${unit.label})`;
            const meta = document.createElement('span');
            meta.className = 'kerala-chart-meta';

            if (!history.length) {
                meta.textContent = 'No history yet';
                head.append(title, meta);
                wrap.appendChild(head);
                chartWrap.replaceChildren(wrap);
                return;
            }

            // Daily shows every entry; monthly/yearly average the entries inside each month/year.
            const aggregate = rows => {
                if (keralaRange === 'daily') return rows.map(r => ({ ...r, label: String(r.date).slice(5) }));
                const len = keralaRange === 'monthly' ? 7 : 4;
                const groups = new Map();
                rows.forEach(r => {
                    const key = String(r.date).slice(0, len);
                    if (!groups.has(key)) groups.set(key, []);
                    groups.get(key).push(r);
                });
                const avg = (list, field) => {
                    const vals = list.map(r => Number(r[field])).filter(v => Number.isFinite(v) && v > 0);
                    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : undefined;
                };
                return Array.from(groups.entries()).sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([key, list]) => ({
                    date: key,
                    label: keralaRange === 'monthly' ? key.slice(2) : key,
                    k24_gram: avg(list, 'k24_gram'),
                    k22_gram: avg(list, 'k22_gram'),
                    k22_pavan: avg(list, 'k22_pavan'),
                    k18_gram: avg(list, 'k18_gram')
                }));
            };
            const periodSuffix = keralaRange === 'daily' ? 'd' : (keralaRange === 'monthly' ? 'mo' : 'y');
            const rangeBar = document.createElement('div');
            rangeBar.className = 'kerala-range';
            rangeBar.setAttribute('role', 'group');
            rangeBar.setAttribute('aria-label', 'Chart period');
            [['daily', 'Daily'], ['monthly', 'Monthly'], ['yearly', 'Yearly']].forEach(([key, text]) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'kerala-range-btn' + (key === keralaRange ? ' is-active' : '');
                btn.textContent = text;
                btn.setAttribute('aria-pressed', key === keralaRange ? 'true' : 'false');
                btn.addEventListener('click', () => {
                    if (key === keralaRange) return;
                    keralaRange = key;
                    storage.set(GOLD_RANGE_STORAGE_KEY, key);
                    renderKeralaChart();
                });
                rangeBar.appendChild(btn);
            });

            const points = aggregate(history).map(item => {
                const k24g = Number(item.k24_gram) || 0;
                const k22g = Number(item.k22_gram) || 0;
                const k18g = typeof item.k18_gram === 'number' ? item.k18_gram : Math.round(k24g * (18 / 24));
                const k24 = k24g * unit.grams;
                const k22 = unitKey === 'pavan' && typeof item.k22_pavan === 'number'
                    ? item.k22_pavan
                    : k22g * unit.grams;
                const k21 = k24g * (21 / 24) * unit.grams;
                const k18 = k18g * unit.grams;
                const byKarat = { '24': k24, '22': k22, '21': k21, '18': k18 };
                return { date: item.date, label: item.label, val: byKarat[karatKey] ?? k22, k24, k22, k21, k18 };
            });

            const movingAvg = (idx, windowSize) => {
                const start = Math.max(0, idx - windowSize + 1);
                let sum = 0;
                for (let j = start; j <= idx; j++) sum += points[j].val;
                return sum / (idx - start + 1);
            };
            points.forEach((p, i) => {
                p.ma7 = movingAvg(i, 7);
                p.ma30 = movingAvg(i, 30);
                p.ma180 = movingAvg(i, 180);
            });

            const vals = points.map(p => p.val);
            const minVal = Math.min(...vals);
            const maxVal = Math.max(...vals);
            const first = points[0];
            const latest = points[points.length - 1];
            const pctChg = first.val > 0 ? ((latest.val - first.val) / first.val) * 100 : 0;
            const chgSign = pctChg >= 0 ? '+' : '';
            meta.textContent = `High ₹${Math.round(maxVal).toLocaleString('en-IN')} · Low ₹${Math.round(minVal).toLocaleString('en-IN')} · ${chgSign}${pctChg.toFixed(1)}% (${points.length}${periodSuffix})`;
            const legend = document.createElement('div');
            legend.className = 'kerala-chart-legend';
            const addLegendItem = (label, cls) => {
                const item = document.createElement('span');
                item.className = `kerala-legend-item ${cls}`;
                item.textContent = label;
                legend.appendChild(item);
            };
            addLegendItem(`${karatKey}K`, 'is-price');
            if (points.length >= 7) addLegendItem('MA7', 'is-ma7');
            if (points.length >= 30) addLegendItem('MA30', 'is-ma30');
            if (points.length >= 180) addLegendItem('MA180', 'is-ma180');

            const headRight = document.createElement('div');
            headRight.className = 'kerala-chart-right';
            headRight.append(legend, meta);
            head.append(title, headRight);
            wrap.appendChild(head);
            wrap.appendChild(rangeBar);

            const W = 920;
            const H = 380;
            const pad = { top: 20, right: 16, bottom: 32, left: 72 };
            const innerW = W - pad.left - pad.right;
            const innerH = H - pad.top - pad.bottom;
            const span = maxVal - minVal || Math.max(maxVal * 0.02, 1);
            const yMin = minVal - span * 0.15;
            const yMax = maxVal + span * 0.15;

            const toX = idx => points.length === 1
                ? pad.left + innerW / 2
                : pad.left + (idx / (points.length - 1)) * innerW;
            const toY = v => pad.top + (1 - (v - yMin) / (yMax - yMin)) * innerH;

            const ns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
            svg.setAttribute('class', 'kerala-chart-svg');
            svg.setAttribute('role', 'img');
            svg.setAttribute('aria-label', 'Kerala 22K gold price history chart');

            for (let i = 0; i <= 4; i++) {
                const ratio = i / 4;
                const y = pad.top + ratio * innerH;
                const v = yMax - ratio * (yMax - yMin);

                const line = document.createElementNS(ns, 'line');
                line.setAttribute('x1', pad.left);
                line.setAttribute('x2', W - pad.right);
                line.setAttribute('y1', y);
                line.setAttribute('y2', y);
                line.setAttribute('class', 'kerala-grid-line');
                svg.appendChild(line);

                const label = document.createElementNS(ns, 'text');
                label.setAttribute('x', pad.left - 8);
                label.setAttribute('y', y + 4);
                label.setAttribute('text-anchor', 'end');
                label.setAttribute('class', 'kerala-axis-label');
                label.textContent = Math.round(v).toLocaleString('en-IN');
                svg.appendChild(label);
            }

            if (points.length > 1) {
                const coords = points.map((p, i) => `${toX(i).toFixed(1)},${toY(p.val).toFixed(1)}`);
                const area = document.createElementNS(ns, 'polygon');
                area.setAttribute(
                    'points',
                    `${toX(0).toFixed(1)},${pad.top + innerH} ${coords.join(' ')} ${toX(points.length - 1).toFixed(1)},${pad.top + innerH}`
                );
                area.setAttribute('class', 'kerala-area');
                svg.appendChild(area);

                const path = document.createElementNS(ns, 'polyline');
                path.setAttribute('points', coords.join(' '));
                path.setAttribute('class', 'kerala-line');
                svg.appendChild(path);

                const drawMaLine = (key, cls) => {
                    const maCoords = [];
                    points.forEach((p, i) => {
                        if (p[key] !== null) maCoords.push(`${toX(i).toFixed(1)},${toY(p[key]).toFixed(1)}`);
                    });
                    if (maCoords.length > 1) {
                        const maLine = document.createElementNS(ns, 'polyline');
                        maLine.setAttribute('points', maCoords.join(' '));
                        maLine.setAttribute('class', cls);
                        svg.appendChild(maLine);
                    }
                };
                drawMaLine('ma180', 'kerala-ma180');
                drawMaLine('ma30', 'kerala-ma30');
                drawMaLine('ma7', 'kerala-ma7');
            }

            const crosshair = document.createElementNS(ns, 'line');
            crosshair.setAttribute('y1', pad.top);
            crosshair.setAttribute('y2', pad.top + innerH);
            crosshair.setAttribute('class', 'kerala-crosshair');
            crosshair.setAttribute('hidden', '');
            svg.appendChild(crosshair);

            const labelStep = Math.max(1, Math.ceil(points.length / 7));
            const showAllDots = points.length <= 20;
            points.forEach((p, i) => {
                const cx = toX(i);
                const cy = toY(p.val);
                if (showAllDots || i === points.length - 1) {
                    const dot = document.createElementNS(ns, 'circle');
                    dot.setAttribute('cx', cx.toFixed(1));
                    dot.setAttribute('cy', cy.toFixed(1));
                    dot.setAttribute('r', points.length === 1 ? '6' : '3');
                    dot.setAttribute('class', 'kerala-dot');
                    svg.appendChild(dot);
                }

                if (i % labelStep === 0 || i === points.length - 1) {
                    const xLabel = document.createElementNS(ns, 'text');
                    xLabel.setAttribute('x', cx.toFixed(1));
                    xLabel.setAttribute('y', H - 10);
                    xLabel.setAttribute('text-anchor', 'middle');
                    xLabel.setAttribute('class', 'kerala-axis-label');
                    xLabel.textContent = p.label || p.date.slice(5);
                    svg.appendChild(xLabel);
                }
            });

            const activeDot = document.createElementNS(ns, 'circle');
            activeDot.setAttribute('r', '6');
            activeDot.setAttribute('class', 'kerala-dot-active');
            activeDot.setAttribute('hidden', '');
            svg.appendChild(activeDot);

            const stage = document.createElement('div');
            stage.className = 'kerala-chart-stage';

            const tooltip = document.createElement('div');
            tooltip.className = 'kerala-tooltip';
            tooltip.hidden = true;

            const fmtInr = v => `₹${Math.round(v).toLocaleString('en-IN')}`;
            function showPoint(idx) {
                const p = points[idx];
                if (!p) return;
                const cx = toX(idx);
                const cy = toY(p.val);

                crosshair.setAttribute('x1', cx.toFixed(1));
                crosshair.setAttribute('x2', cx.toFixed(1));
                crosshair.removeAttribute('hidden');

                activeDot.setAttribute('cx', cx.toFixed(1));
                activeDot.setAttribute('cy', cy.toFixed(1));
                activeDot.removeAttribute('hidden');

                const tipHead = document.createElement('div');
                tipHead.className = 'kerala-tooltip-date';
                tipHead.textContent = `${p.date}${keralaRange === 'daily' ? '' : ' (avg)'} · per ${unit.label}`;

                const rows = [
                    ['24K', p.k24],
                    ['22K', p.k22],
                    ['21K', p.k21],
                    ['18K', p.k18]
                ].map(([label, val]) => {
                    const row = document.createElement('div');
                    row.className = label === `${karatKey}K` ? 'kerala-tooltip-row is-active' : 'kerala-tooltip-row';
                    const kSpan = document.createElement('span');
                    kSpan.textContent = label;
                    const vSpan = document.createElement('strong');
                    vSpan.textContent = fmtInr(val);
                    row.append(kSpan, vSpan);
                    return row;
                });

                const maRows = [];
                if (p.ma7 !== null) maRows.push(['MA7', p.ma7, 'is-ma7']);
                if (p.ma30 !== null) maRows.push(['MA30', p.ma30, 'is-ma30']);
                if (p.ma180 !== null) maRows.push(['MA180', p.ma180, 'is-ma180']);
                const extraRows = maRows.map(([label, val, cls]) => {
                    const row = document.createElement('div');
                    row.className = `kerala-tooltip-row ${cls}`;
                    const kSpan = document.createElement('span');
                    kSpan.textContent = label;
                    const vSpan = document.createElement('strong');
                    vSpan.textContent = fmtInr(val);
                    row.append(kSpan, vSpan);
                    return row;
                });

                tooltip.replaceChildren(tipHead, ...rows, ...extraRows);
                tooltip.hidden = false;

                const pctX = (cx / W) * 100;
                const pctY = (cy / H) * 100;
                tooltip.style.left = pctX > 65 ? 'auto' : `calc(${pctX.toFixed(1)}% + 12px)`;
                tooltip.style.right = pctX > 65 ? `calc(${(100 - pctX).toFixed(1)}% + 12px)` : 'auto';
                tooltip.style.top = `${Math.min(Math.max(pctY - 12, 6), 62).toFixed(1)}%`;
            }

            svg.addEventListener('pointermove', e => {
                const rect = svg.getBoundingClientRect();
                if (!rect.width) return;
                const svgX = ((e.clientX - rect.left) / rect.width) * W;
                let nearest = 0;
                let bestDist = Infinity;
                for (let i = 0; i < points.length; i++) {
                    const dist = Math.abs(toX(i) - svgX);
                    if (dist < bestDist) {
                        bestDist = dist;
                        nearest = i;
                    }
                }
                showPoint(nearest);
            });

            svg.addEventListener('pointerleave', () => {
                tooltip.hidden = true;
                crosshair.setAttribute('hidden', '');
                activeDot.setAttribute('hidden', '');
            });

            stage.append(svg, tooltip);
            wrap.appendChild(stage);
            chartWrap.replaceChildren(wrap);
        }

        function renderChart(code) {
            if (goldMode === 'kerala') {
                renderKeralaChart();
                return;
            }
            const theme = activeTheme();
            const symbol = chartSymbolFor(code);
            const chartKey = `${symbol}:${theme}`;
            if (lastChartKey === chartKey && chartWrap.childElementCount > 0) return;
            lastChartKey = chartKey;

            const container = document.createElement('div');
            container.className = 'tradingview-widget-container';
            const widget = document.createElement('div');
            widget.className = 'tradingview-widget-container__widget';
            const script = document.createElement('script');
            script.type = 'text/javascript';
            script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
            script.async = true;
            script.textContent = JSON.stringify({
                autosize: true,
                symbol,
                interval: 'D',
                timezone: 'Etc/UTC',
                theme,
                style: '3',
                locale: 'en',
                allow_symbol_change: true,
                calendar: false,
                support_host: 'https://www.tradingview.com'
            });
            script.onerror = () => renderChartFallback(symbol);
            container.append(widget, script);
            chartWrap.replaceChildren(container);

            setTimeout(() => {
                if (lastChartKey === chartKey && !chartWrap.querySelector('iframe')) {
                    renderChartFallback(symbol);
                }
            }, 5000);
        }

        async function updatePrices(code) {
            const target = goldMode === 'kerala' ? 'INR' : code.toUpperCase();
            if (goldMode !== 'kerala') storage.set(GOLD_STORAGE_KEY, target);
            statusEl.textContent = goldMode === 'kerala'
                ? 'Loading Kerala retail rates…'
                : 'Fetching live gold spot & FX rate…';
            renderChart(target);

            try {
                if (goldMode === 'kerala') {
                    const todayIst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
                    const keralaData = await fetch(`${KERALA_GOLD_URL}?t=${Date.now()}`)
                        .then(r => (r.ok ? r.json() : null))
                        .catch(() => null)
                        .then(async local => {
                            if (local && local.rates && local.rate_date === todayIst) return local;
                            const live = await fetch(KERALA_GOLD_FALLBACK_URL)
                                .then(r => (r.ok ? r.json() : null))
                                .catch(() => null);
                            if (!(live && live.rates)) return local;
                            // The live feed has no history: keep our saved history and add the live day to it.
                            const history = Array.isArray(local && local.history) ? local.history.slice() : [];
                            const liveDate = live.rate_date || todayIst;
                            const k24 = live.rates.k24 && live.rates.k24.per_gram;
                            const k22 = live.rates.k22 && live.rates.k22.per_gram;
                            const k18 = live.rates.k18 && live.rates.k18.per_gram;
                            if (k24 && k22 && !history.some(h => h.date === liveDate)) {
                                history.push({
                                    date: liveDate,
                                    k24_gram: k24,
                                    k22_gram: k22,
                                    k22_pavan: (live.rates.k22 && live.rates.k22.per_pavan) || k22 * 8,
                                    k18_gram: k18 || Math.round(k24 * 18 / 24)
                                });
                                history.sort((x, y) => (x.date < y.date ? -1 : 1));
                            }
                            return { ...live, history };
                        });

                    if (keralaData && keralaData.rates) {
                        lastCurrency = 'INR';
                        lastKeralaData = keralaData;
                        renderPrices();
                        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        statusEl.textContent = `Kerala retail (${keralaData.rate_date || 'today'}) · 1 pavan = 8 g · 1 tola = 11.6638 g · Updated ${time}`;
                        return;
                    }
                }

                const spotPromise = fetch(GOLD_SPOT_URL).then(r => {
                    if (!r.ok) throw new Error(`Spot HTTP ${r.status}`);
                    return r.json();
                });
                const [spotData, fxRate] = await Promise.all([spotPromise, fetchUsdRate(target)]);
                const spotUsd = parseFloat(spotData.price);
                if (isNaN(spotUsd)) throw new Error('Invalid spot price');

                lastSpotUsd = spotUsd;
                lastFxRate = fxRate;
                lastCurrency = target;
                lastKeralaData = null;
                renderPrices();
                renderChart(target);

                const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const chartNote = target !== 'USD' && !TV_XAU_CURRENCIES.has(target)
                    ? ` · Chart in XAU/USD (converted to ${target} above)`
                    : '';
                statusEl.textContent = `Spot XAU/USD $${spotUsd.toFixed(2)} · 1 troy oz = 31.1035 g · 1 pavan = 8 g · 1 tola = 11.6638 g${chartNote} · Updated ${time}`;
            } catch (error) {
                console.error('Gold price error:', error);
                statusEl.textContent = 'Could not load live spot rate right now. Chart remains interactive below.';
            }
        }

        const saved = storage.get(GOLD_STORAGE_KEY);
        if (saved && CURRENCIES.some(c => c.code === saved)) {
            currencyInput.value = saved;
        }
        const savedUnit = storage.get(GOLD_UNIT_STORAGE_KEY);
        if (savedUnit && GOLD_UNITS[savedUnit]) {
            unitSelect.value = savedUnit;
        } else {
            unitSelect.value = 'pavan';
        }
        const savedKarat = storage.get(GOLD_KARAT_STORAGE_KEY);
        if (karatSelect && savedKarat && ['24', '22', '21', '18'].includes(savedKarat)) {
            karatSelect.value = savedKarat;
        } else if (karatSelect) {
            karatSelect.value = '22';
        }
        try {
            const savedJewel = JSON.parse(storage.get(GOLD_JEWEL_STORAGE_KEY) || 'null');
            if (savedJewel && jewelGramsInput) {
                if (savedJewel.qty !== undefined) jewelGramsInput.value = savedJewel.qty;
                if (jewelUnitSelect && GOLD_UNITS[savedJewel.unit]) jewelUnitSelect.value = savedJewel.unit;
                if (jewelKaratSelect && ['24', '22', '21', '18'].includes(savedJewel.karat)) jewelKaratSelect.value = savedJewel.karat;
                if (savedJewel.making !== undefined) jewelMakingInput.value = savedJewel.making;
                if (savedJewel.tax !== undefined) jewelTaxInput.value = savedJewel.tax;
                if (savedJewel.extra !== undefined) jewelExtraInput.value = savedJewel.extra;
                if (jewelBox && savedJewel.open) jewelBox.open = true;
            }
        } catch { /* ignore invalid saved state */ }
        setGoldMode(goldMode);
        renderPrices();

        if (tabGlobal && tabKerala) {
            [tabGlobal, tabKerala].forEach(btn => {
                btn.addEventListener('click', () => {
                    setGoldMode(btn.dataset.goldMode);
                    updatePrices(currencyInput.value);
                });
            });
        }

        initCurrencyPicker($('#goldCurrencySelect'), code => updatePrices(code));
        unitSelect.addEventListener('change', renderPrices);
        if (karatSelect) karatSelect.addEventListener('change', renderPrices);
        [jewelGramsInput, jewelMakingInput, jewelTaxInput, jewelExtraInput].forEach(el => {
            if (el) el.addEventListener('input', renderPrices);
        });
        if (jewelKaratSelect) jewelKaratSelect.addEventListener('change', renderPrices);
        if (jewelBox) {
            jewelBox.addEventListener('toggle', () => renderPrices());
        }
        if (jewelUnitSelect) {
            jewelUnitSelect.addEventListener('change', () => {
                if (jewelUnitSelect.value === 'pavan' && jewelGramsInput.value === '8') {
                    jewelGramsInput.value = '1';
                } else if (jewelUnitSelect.value === 'gram' && jewelGramsInput.value === '1') {
                    jewelGramsInput.value = '8';
                }
                renderPrices();
            });
        }
        refreshBtn.addEventListener('click', () => updatePrices(currencyInput.value));
        tool.addEventListener('tool:open', () => updatePrices(currencyInput.value));

        const themeBtn = $('#themeToggle');
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                if (tool.style.display === 'block') {
                    setTimeout(() => renderChart(currencyInput.value), 0);
                }
            });
        }
    }

    // ---------- Zakat calculator ----------

    function initZakat() {
        const tool = $('#zakatTool');
        if (!tool) return;

        const currencyInput = $('#zakatCurrencyName');
        const goldGramsInput = $('#zakatGoldGrams');
        const goldKaratSelect = $('#zakatGoldKarat');
        const cashInput = $('#zakatCash');
        const investInput = $('#zakatInvest');
        const debtInput = $('#zakatDebt');
        const statusLabel = $('#zakatStatusLabel');
        const dueEl = $('#zakatDue');
        const netWealthEl = $('#zakatNetWealth');
        const goldValEl = $('#zakatGoldVal');
        const nisabEl = $('#zakatNisabVal');
        const noteEl = $('#zakatSourceNote');

        let perGram24 = null;
        let activeCurrency = 'INR';

        function renderZakat() {
            const fmt = v => `${formatCurrency(v)} ${activeCurrency}`;
            const grams = Math.max(parseFloat(goldGramsInput.value) || 0, 0);
            const karat = Number(goldKaratSelect.value) || 22;
            const cash = Math.max(parseFloat(cashInput.value) || 0, 0);
            const invest = Math.max(parseFloat(investInput.value) || 0, 0);
            const debt = Math.max(parseFloat(debtInput.value) || 0, 0);

            const goldVal = perGram24 !== null ? grams * perGram24 * (karat / 24) : 0;
            const netWealth = Math.max(goldVal + cash + invest - debt, 0);
            const nisab = perGram24 !== null ? 85 * perGram24 : null;
            const eligible = nisab !== null && netWealth >= nisab;
            const due = eligible ? netWealth * 0.025 : 0;

            goldValEl.textContent = fmt(goldVal);
            netWealthEl.textContent = fmt(netWealth);
            nisabEl.textContent = nisab !== null ? fmt(nisab) : 'Unavailable';
            dueEl.textContent = fmt(due);
            if (nisab !== null) {
                statusLabel.textContent = eligible
                    ? 'Annual Zakat (2.5% · Above Nisab)'
                    : 'Annual Zakat (2.5% · Below Nisab)';
            }
        }

        async function loadZakatGold(code) {
            const target = (code || 'INR').toUpperCase();
            activeCurrency = target;
            noteEl.textContent = `Fetching live 24K gold price in ${target}…`;
            try {
                if (target === 'INR') {
                    const kerala = await fetch(KERALA_GOLD_URL)
                        .then(r => (r.ok ? r.json() : null))
                        .catch(() => null);
                    if (kerala && kerala.rates && kerala.rates.k24) {
                        perGram24 = Number(kerala.rates.k24.per_gram);
                        noteEl.textContent = `Nisab based on 85 g 24K Kerala retail (${formatCurrency(perGram24)} INR/g · ${kerala.rate_date || 'today'}).`;
                        renderZakat();
                        return;
                    }
                }
                const [spotData, fxRate] = await Promise.all([
                    fetch(GOLD_SPOT_URL).then(r => {
                        if (!r.ok) throw new Error(`Spot HTTP ${r.status}`);
                        return r.json();
                    }),
                    fetchUsdRate(target)
                ]);
                perGram24 = (parseFloat(spotData.price) * fxRate) / TROY_OUNCE_GRAMS;
                noteEl.textContent = `Nisab based on 85 g 24K spot (${formatCurrency(perGram24)} ${target}/g).`;
            } catch (err) {
                console.error('Zakat gold fetch error:', err);
                perGram24 = null;
                noteEl.textContent = 'Could not load live 24K gold rate for Nisab.';
            }
            renderZakat();
        }

        initCurrencyPicker($('#zakatCurrencySelect'), code => loadZakatGold(code));
        [goldGramsInput, cashInput, investInput, debtInput].forEach(el => {
            el.addEventListener('input', renderZakat);
        });
        goldKaratSelect.addEventListener('change', renderZakat);
        tool.addEventListener('tool:open', () => loadZakatGold(currencyInput.value));
    }

    // ---------- Remittance converter ----------

    function initRemit() {
        const tool = $('#remitTool');
        if (!tool) return;

        const REMIT_APPS_KEY = 'pishukkan_remit_apps';
        const REMIT_STATE_KEY = 'pishukkan_remit_state';
        const fromInput = $('#remitFromName');
        const toInput = $('#remitToName');
        const amountInput = $('#remitAmount');
        const appsList = $('#remitAppsList');
        const addBtn = $('#remitAddAppBtn');
        const bestLabelEl = $('#remitBestLabel');
        const netEl = $('#remitNetReceived');
        const midEl = $('#remitMidRate');
        const advEl = $('#remitAdvantage');
        const feeEl = $('#remitBestFee');
        const statusEl = $('#remitStatus');

        let midRate = null;
        let fromCode = 'BHD';
        let toCode = 'INR';
        let apps = [
            { name: '', rate: '', fee: '0' },
            { name: '', rate: '', fee: '0' }
        ];

        try {
            const saved = JSON.parse(storage.get(REMIT_APPS_KEY) || 'null');
            if (Array.isArray(saved) && saved.length > 0) {
                apps = saved.map(item => ({
                    name: String(item.name || ''),
                    rate: item.rate !== undefined ? String(item.rate) : '',
                    fee: item.fee !== undefined ? String(item.fee) : '0'
                }));
            }
        } catch { /* ignore invalid saved apps */ }

        function saveApps() {
            storage.set(REMIT_APPS_KEY, JSON.stringify(apps));
        }

        function saveRemitState() {
            storage.set(REMIT_STATE_KEY, JSON.stringify({
                from: fromInput.value,
                to: toInput.value,
                amount: amountInput.value
            }));
        }

        try {
            const savedState = JSON.parse(storage.get(REMIT_STATE_KEY) || 'null');
            if (savedState) {
                if (savedState.from && CURRENCIES.some(c => c.code === savedState.from)) fromInput.value = savedState.from;
                if (savedState.to && CURRENCIES.some(c => c.code === savedState.to)) toInput.value = savedState.to;
                if (savedState.amount !== undefined) amountInput.value = savedState.amount;
            }
        } catch { /* ignore invalid saved state */ }

        function computeAppResult(app, amount) {
            const customRate = Math.max(parseFloat(app.rate) || 0, 0);
            const fee = Math.max(parseFloat(app.fee) || 0, 0);
            const effRate = customRate > 0 ? customRate : (midRate || 0);
            const netSend = Math.max(amount - fee, 0);
            return { effRate, fee, netReceived: netSend * effRate };
        }

        function updateSummary() {
            const amount = Math.max(parseFloat(amountInput.value) || 0, 0);
            const results = apps.map((app, idx) => ({
                idx,
                name: app.name.trim() || `App ${idx + 1}`,
                ...computeAppResult(app, amount)
            }));

            const sorted = [...results].sort((a, b) => b.netReceived - a.netReceived);
            const best = sorted[0];
            const second = sorted[1];

            $$('.remit-app-row', appsList).forEach((row, idx) => {
                const res = results[idx];
                const isBest = best && res.idx === best.idx && res.netReceived > 0;
                row.classList.toggle('is-best', Boolean(isBest));
                const outEl = $('.remit-app-out strong', row);
                const tagEl = $('.remit-app-out .result-label', row);
                if (outEl) outEl.textContent = `${formatCurrency(res.netReceived)} ${toCode}`;
                if (tagEl) tagEl.textContent = isBest ? 'Best net received' : 'Net received';
            });

            midEl.textContent = midRate !== null ? `1 ${fromCode} = ${midRate.toFixed(4)} ${toCode}` : '—';
            if (!best || best.netReceived <= 0) {
                bestLabelEl.textContent = 'Best option';
                netEl.textContent = `0.000 ${toCode}`;
                advEl.textContent = '—';
                feeEl.textContent = `0.000 ${fromCode}`;
                return;
            }

            bestLabelEl.textContent = `Best: ${best.name}`;
            netEl.textContent = `${formatCurrency(best.netReceived)} ${toCode}`;
            advEl.textContent = second ? `+${formatCurrency(best.netReceived - second.netReceived)} ${toCode}` : '—';
            feeEl.textContent = `${formatCurrency(best.fee)} ${fromCode}`;
        }

        function renderApps() {
            const rows = apps.map((app, idx) => {
                const row = document.createElement('div');
                row.className = 'remit-app-row';

                const makeField = (labelText, type, val, placeholder, step, onInput) => {
                    const wrap = document.createElement('div');
                    wrap.className = 'field';
                    const lbl = document.createElement('label');
                    lbl.className = 'field-label';
                    lbl.textContent = labelText;
                    const inp = document.createElement('input');
                    inp.type = type;
                    inp.className = 'input';
                    inp.value = val;
                    if (placeholder) inp.placeholder = placeholder;
                    if (type === 'number') {
                        inp.min = '0';
                        inp.step = step;
                    }
                    inp.addEventListener('input', () => {
                        onInput(inp.value);
                        saveApps();
                        updateSummary();
                    });
                    wrap.append(lbl, inp);
                    return wrap;
                };

                const nameField = makeField('App / Bank', 'text', app.name, 'e.g. STC Pay, Beyon Money, TapTap Send', '', v => {
                    apps[idx].name = v;
                });
                const rateField = makeField(`Bank rate (${toCode})`, 'number', app.rate, midRate ? midRate.toFixed(4) : 'Mid-market', '0.0001', v => {
                    apps[idx].rate = v;
                });
                const feeField = makeField(`Fee (${fromCode})`, 'number', app.fee, '0', 'any', v => {
                    apps[idx].fee = v;
                });

                const out = document.createElement('div');
                out.className = 'remit-app-out';
                const outLabel = document.createElement('span');
                outLabel.className = 'result-label';
                outLabel.textContent = 'Net received';
                const outVal = document.createElement('strong');
                outVal.textContent = `0.000 ${toCode}`;
                out.append(outLabel, outVal);

                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'remit-remove-btn';
                removeBtn.setAttribute('aria-label', 'Remove app');
                removeBtn.title = 'Remove app';
                removeBtn.disabled = apps.length <= 1;
                const svgNs = 'http://www.w3.org/2000/svg';
                const xIcon = document.createElementNS(svgNs, 'svg');
                xIcon.setAttribute('width', '14');
                xIcon.setAttribute('height', '14');
                xIcon.setAttribute('viewBox', '0 0 24 24');
                xIcon.setAttribute('fill', 'none');
                xIcon.setAttribute('stroke', 'currentColor');
                xIcon.setAttribute('stroke-width', '2.2');
                xIcon.setAttribute('stroke-linecap', 'round');
                xIcon.setAttribute('aria-hidden', 'true');
                const l1 = document.createElementNS(svgNs, 'line');
                l1.setAttribute('x1', '18'); l1.setAttribute('y1', '6');
                l1.setAttribute('x2', '6'); l1.setAttribute('y2', '18');
                const l2 = document.createElementNS(svgNs, 'line');
                l2.setAttribute('x1', '6'); l2.setAttribute('y1', '6');
                l2.setAttribute('x2', '18'); l2.setAttribute('y2', '18');
                xIcon.append(l1, l2);
                removeBtn.appendChild(xIcon);
                removeBtn.addEventListener('click', () => {
                    if (apps.length <= 1) return;
                    apps.splice(idx, 1);
                    saveApps();
                    renderApps();
                });

                row.append(nameField, rateField, feeField, out, removeBtn);
                return row;
            });

            appsList.replaceChildren(...rows);
            updateSummary();
        }

        async function loadRemitRate() {
            fromCode = (fromInput.value || 'BHD').toUpperCase();
            toCode = (toInput.value || 'INR').toUpperCase();
            statusEl.textContent = `Fetching ${fromCode} → ${toCode} rate…`;
            try {
                const [rFrom, rTo] = await Promise.all([fetchUsdRate(fromCode), fetchUsdRate(toCode)]);
                midRate = rTo / rFrom;
                const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                statusEl.textContent = `Live mid-market FX · Updated ${time}`;
            } catch (err) {
                console.error('Remit FX error:', err);
                midRate = null;
                statusEl.textContent = 'Could not load live exchange rate.';
            }
            renderApps();
        }

        initCurrencyPicker($('#remitFromSelect'), () => { saveRemitState(); loadRemitRate(); });
        initCurrencyPicker($('#remitToSelect'), () => { saveRemitState(); loadRemitRate(); });
        amountInput.addEventListener('input', () => { saveRemitState(); updateSummary(); });
        addBtn.addEventListener('click', () => {
            apps.push({ name: '', rate: '', fee: '0' });
            saveApps();
            renderApps();
        });
        renderApps();
        tool.addEventListener('tool:open', loadRemitRate);
    }

    // ---------- FD / RD calculator ----------

    function initFd() {
        const tool = $('#fdTool');
        if (!tool) return;

        const tabFd = $('#fdTabFixed');
        const tabRd = $('#fdTabRecurring');
        const amountLabel = $('#fdAmountLabel');
        const amountInput = $('#fdAmount');
        const rateInput = $('#fdRate');
        const compSelect = $('#fdCompounding');
        const yearsInput = $('#fdYears');
        const monthsInput = $('#fdMonths');
        const maturityEl = $('#fdMaturity');
        const principalEl = $('#fdPrincipal');
        const interestEl = $('#fdInterest');

        let mode = 'fd';

        function renderFd() {
            const amount = Math.max(parseFloat(amountInput.value) || 0, 0);
            const annualRate = Math.max(parseFloat(rateInput.value) || 0, 0) / 100;
            const n = Math.max(parseInt(compSelect.value, 10) || 4, 1);
            const years = Math.max(parseInt(yearsInput.value, 10) || 0, 0);
            const months = Math.max(parseInt(monthsInput.value, 10) || 0, 0);
            const totalMonths = years * 12 + months;

            let principal = 0;
            let maturity = 0;

            if (mode === 'fd') {
                principal = amount;
                const t = totalMonths / 12;
                maturity = amount * Math.pow(1 + annualRate / n, n * t);
            } else {
                principal = amount * totalMonths;
                for (let m = 1; m <= totalMonths; m++) {
                    const remainingYears = (totalMonths - m + 1) / 12;
                    maturity += amount * Math.pow(1 + annualRate / n, n * remainingYears);
                }
            }

            const interest = Math.max(maturity - principal, 0);
            maturityEl.textContent = formatCurrency(maturity);
            principalEl.textContent = formatCurrency(principal);
            interestEl.textContent = formatCurrency(interest);
        }

        [tabFd, tabRd].forEach(btn => {
            btn.addEventListener('click', () => {
                mode = btn.dataset.fdMode === 'rd' ? 'rd' : 'fd';
                const isRd = mode === 'rd';
                tabFd.classList.toggle('is-active', !isRd);
                tabFd.setAttribute('aria-selected', String(!isRd));
                tabRd.classList.toggle('is-active', isRd);
                tabRd.setAttribute('aria-selected', String(isRd));
                amountLabel.textContent = isRd ? 'Monthly deposit' : 'Deposit amount';
                if (isRd && amountInput.value === '100000') amountInput.value = '5000';
                if (!isRd && amountInput.value === '5000') amountInput.value = '100000';
                renderFd();
            });
        });

        [amountInput, rateInput, yearsInput, monthsInput].forEach(el => {
            el.addEventListener('input', renderFd);
        });
        compSelect.addEventListener('change', renderFd);
        renderFd();
    }

    // ---------- Start ----------

    initCalculators();
    initBudget();
    initGold();
    initZakat();
    initRemit();
    initFd();
    initToolNavigation();
})();
