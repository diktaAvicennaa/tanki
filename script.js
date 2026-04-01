// CONFIG
let maxCapacity = 1000;
let level = 62;
let trend = 1;
let historyData = new Array(20).fill(50);

// ELEMENTS
const el = {
    water: document.getElementById('waterElement'),
    vol: document.getElementById('volumeText'),
    lev: document.getElementById('levelText'),
    statusText: document.getElementById('statusText'),
    statusDesc: document.getElementById('statusDesc'),
    trendText: document.getElementById('trendText'),
    capLabel: document.getElementById('capacityLabel'),
    chartLine: document.getElementById('chartLine'),
    chartDot: document.getElementById('chartDot'),
    modal: document.getElementById('settingsModal'),
    inputCap: document.getElementById('inputCapacity')
};

// INIT
function initApp() {
    const saved = localStorage.getItem('hydroSenseConfig');
    if (saved) {
        const config = JSON.parse(saved);
        maxCapacity = config.capacity;
    }
    if (el.capLabel) el.capLabel.innerText = maxCapacity;
    updateUI(level);
}

// SETTINGS
function toggleSettings() {
    const m = el.modal;
    if (m.classList.contains('hidden')) {
        m.classList.remove('hidden');
        setTimeout(() => m.classList.remove('opacity-0'), 10);
        if (el.inputCap) el.inputCap.value = maxCapacity;
    } else {
        m.classList.add('opacity-0');
        setTimeout(() => m.classList.add('hidden'), 300);
    }
}

function saveSettings() {
    if (!el.inputCap) return;
    const val = parseInt(el.inputCap.value);
    if (val > 0) {
        maxCapacity = val;
        localStorage.setItem('hydroSenseConfig', JSON.stringify({ capacity: maxCapacity }));
        if (el.capLabel) el.capLabel.innerText = maxCapacity;
        updateUI(level);
        toggleSettings();
    }
}

// LOGIC
setInterval(() => {
    if (level >= 95) trend = -1;
    if (level <= 10) trend = 1;

    const change = (Math.random() * 2 * trend) + (Math.random() - 0.5);
    level += change;
    if (level > 100) level = 100;
    if (level < 0) level = 0;

    updateUI(level);
    updateChart(level);
}, 800);

function updateUI(val) {
    const intVal = Math.round(val);
    const volume = Math.round((val / 100) * maxCapacity);

    if (el.water) el.water.style.height = `${val}%`;
    if (el.lev) el.lev.innerText = intVal;
    if (el.vol) el.vol.innerText = volume;

    if (el.trendText) {
        if (trend > 0) {
            el.trendText.innerText = "NAIK";
            el.trendText.className = "text-3xl font-extrabold text-slate-900 mb-4 tracking-tight";
        } else if (trend < 0) {
            el.trendText.innerText = "TURUN";
            el.trendText.className = "text-3xl font-extrabold text-orange-500 mb-4 tracking-tight";
        } else {
            el.trendText.innerText = "STABIL";
            el.trendText.className = "text-3xl font-extrabold text-slate-500 mb-4 tracking-tight";
        }
    }

    if (val <= 20) {
        if (el.statusText) {
            el.statusText.innerText = "KRITIS";
            el.statusText.className = "text-2xl font-bold text-red-500 mb-1 tracking-tight";
        }
        if (el.statusDesc) el.statusDesc.innerText = "Isi tanki rendah";
    } else if (val >= 90) {
        if (el.statusText) {
            el.statusText.innerText = "PENUH";
            el.statusText.className = "text-2xl font-bold text-orange-500 mb-1 tracking-tight";
        }
        if (el.statusDesc) el.statusDesc.innerText = "Kapasitas hampir penuh";
    } else {
        if (el.statusText) {
            el.statusText.innerText = "NORMAL";
            el.statusText.className = "text-2xl font-bold text-blue-500 mb-1 tracking-tight";
        }
        if (el.statusDesc) el.statusDesc.innerText = "Isi tanki normal";
    }
}

function updateChart(newVal) {
    if (!el.chartLine || !el.chartDot) return;

    historyData.push(newVal);
    historyData.shift();

    const getX = (i) => (i / (historyData.length - 1)) * 100;
    const getY = (v) => 100 - v;

    const points = historyData.map((val, i) => ({ x: getX(i), y: getY(val) }));

    const line = (pointA, pointB) => {
        const lengthX = pointB.x - pointA.x;
        const lengthY = pointB.y - pointA.y;
        return { length: Math.sqrt(Math.pow(lengthX, 2) + Math.pow(lengthY, 2)), angle: Math.atan2(lengthY, lengthX) };
    };
    const controlPoint = (current, previous, next, reverse) => {
        const p = previous || current;
        const n = next || current;
        const o = line(p, n);
        const angle = o.angle + (reverse ? Math.PI : 0);
        const length = o.length * 0.2;
        const x = current.x + Math.cos(angle) * length;
        const y = current.y + Math.sin(angle) * length;
        return { x, y };
    };
    const bezierCommand = (point, i, a) => {
        const cps = controlPoint(a[i - 1], a[i - 2], point);
        const cpe = controlPoint(point, a[i - 1], a[i + 1], true);
        return `C ${cps.x},${cps.y} ${cpe.x},${cpe.y} ${point.x},${point.y}`;
    };

    const d = points.reduce((acc, point, i, a) => {
        if (i === 0) return `M ${point.x},${point.y}`;
        return `${acc} ${bezierCommand(point, i, a)}`;
    }, "");

    el.chartLine.setAttribute('d', d);
    const last = points[points.length - 1];
    el.chartDot.setAttribute('cx', last.x);
    el.chartDot.setAttribute('cy', last.y);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
