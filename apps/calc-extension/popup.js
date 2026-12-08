const MODES = {
    emi: {
        primary: 'Loan amount',
        rate: 'Interest rate (% / yr)',
        result: 'Monthly payment',
        sub1: 'Total interest',
        sub2: 'Total you pay',
        calc(p, r, months) {
            if (months <= 0) return null;
            const emi = r === 0 ? p / months : (p * (r / 1200) * Math.pow(1 + r / 1200, months)) / (Math.pow(1 + r / 1200, months) - 1);
            return { main: emi, s1: emi * months - p, s2: emi * months };
        }
    },
    sip: {
        primary: 'Monthly investment',
        rate: 'Expected return (% / yr)',
        result: 'Final value',
        sub1: 'You put in',
        sub2: 'You earn',
        calc(p, r, months) {
            if (months <= 0) return null;
            const rm = r / 1200;
            const total = r === 0 ? p * months : p * ((Math.pow(1 + rm, months) - 1) / rm) * (1 + rm);
            const inv = p * months;
            return { main: total, s1: inv, s2: total - inv };
        }
    },
    lumpsum: {
        primary: 'Investment amount',
        rate: 'Expected return (% / yr)',
        result: 'Final value',
        sub1: 'You put in',
        sub2: 'You earn',
        calc(p, r, months) {
            const total = p * Math.pow(1 + r / 100, months / 12);
            return { main: total, s1: p, s2: total - p };
        }
    },
    goal: {
        primary: 'Goal amount',
        rate: 'Expected return (% / yr)',
        result: 'Save each month',
        sub1: '',
        sub2: '',
        calc(p, r, months) {
            if (months <= 0) return null;
            const rm = r / 1200;
            const monthly = r === 0 ? p / months : p / (((Math.pow(1 + rm, months) - 1) * (1 + rm)) / rm);
            return { main: monthly };
        }
    },
    afford: {
        primary: 'Monthly EMI you can pay',
        rate: 'Interest rate (% / yr)',
        result: 'Max loan amount',
        sub1: 'Total interest',
        sub2: 'Total you pay',
        calc(p, r, months) {
            if (months <= 0) return null;
            const rm = r / 1200;
            const loan = r === 0 ? p * months : (p * (Math.pow(1 + rm, months) - 1)) / (rm * Math.pow(1 + rm, months));
            const total = p * months;
            return { main: loan, s1: total - loan, s2: total };
        }
    }
};

let activeMode = 'emi';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const fmt = v => (isNaN(v) ? '0.00' : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

function animateNumber(el, target, duration = 320) {
    if (!el || isNaN(target)) return;
    if (el._rafId) cancelAnimationFrame(el._rafId);
    const startVal = typeof el._numVal === 'number' ? el._numVal : 0;
    if (reduceMotion || startVal === target) {
        el._numVal = target;
        el.textContent = fmt(target);
        return;
    }
    const startTime = performance.now();
    function tick(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startVal + (target - startVal) * eased;
        el._numVal = current;
        el.textContent = fmt(current);
        if (t < 1) {
            el._rafId = requestAnimationFrame(tick);
        } else {
            el._numVal = target;
            el.textContent = fmt(target);
        }
    }
    el._rafId = requestAnimationFrame(tick);
}

function render() {
    const cfg = MODES[activeMode];
    document.getElementById('labelPrimary').textContent = cfg.primary;
    document.getElementById('labelRate').textContent = cfg.rate;
    document.getElementById('resultLabel').textContent = cfg.result;

    const p = parseFloat(document.getElementById('inputPrimary').value) || 0;
    const r = parseFloat(document.getElementById('inputRate').value) || 0;
    const months = (parseFloat(document.getElementById('inputYears').value) || 0) * 12 +
        (parseFloat(document.getElementById('inputMonths').value) || 0);

    const out = cfg.calc(p, r, months);
    const resultMain = document.getElementById('resultMain');
    const calcEmpty = document.getElementById('calcEmpty');
    const breakdown = document.getElementById('breakdownRow');

    if (!out || p <= 0) {
        resultMain.textContent = '—';
        calcEmpty.hidden = false;
        breakdown.style.display = 'none';
        return;
    }

    calcEmpty.hidden = true;
    animateNumber(resultMain, out.main);

    if (cfg.sub1) {
        breakdown.style.display = 'grid';
        document.getElementById('subLabel1').textContent = cfg.sub1;
        document.getElementById('subLabel2').textContent = cfg.sub2;
        animateNumber(document.getElementById('subVal1'), out.s1);
        animateNumber(document.getElementById('subVal2'), out.s2);
    } else {
        breakdown.style.display = 'none';
    }
}

document.querySelectorAll('#calcTabs .tab').forEach(btn => {
    btn.addEventListener('click', () => {
        activeMode = btn.dataset.tab;
        document.querySelectorAll('#calcTabs .tab').forEach(b => b.classList.toggle('is-active', b === btn));
        render();
    });
});

['inputPrimary', 'inputRate', 'inputYears', 'inputMonths'].forEach(id => {
    document.getElementById(id).addEventListener('input', render);
});

render();
