const diffInput = document.getElementById("diffInput");
const hitInput = document.getElementById("hitInput");
const blockInput = document.getElementById("blockInput");
const res1 = document.getElementById("res1");
const res2 = document.getElementById("res2");
const diffShow = document.getElementById("diffShow");
const status1 = document.getElementById("status1");
const status2 = document.getElementById("status2");

let chart;

function setStatus(node, message, isError = false) {
    node.textContent = message;
    node.className = isError ? "status error" : "status";
}

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
}

async function calcByDiff() {
    const diff = Number.parseFloat(diffInput.value);
    if (Number.isNaN(diff)) {
        res1.textContent = "-- %";
        setStatus(status1, "");
        return;
    }

    setStatus(status1, "计算中...");
    try {
        const data = await fetchJson(`/api/hit-rate?diff=${encodeURIComponent(diff)}`);
        res1.textContent = `${data.rate.toFixed(1)} %`;
        setStatus(status1, "");
    } catch (error) {
        res1.textContent = "-- %";
        setStatus(status1, "计算失败，请检查接口是否可用。", true);
    }
}

async function calcByValues() {
    const hit = Number.parseFloat(hitInput.value);
    const block = Number.parseFloat(blockInput.value);

    if (Number.isNaN(hit) || Number.isNaN(block)) {
        res2.textContent = "-- %";
        diffShow.textContent = "等待输入...";
        setStatus(status2, "");
        updateChartHighlight(null, null);
        return;
    }

    setStatus(status2, "计算中...");
    try {
        const data = await fetchJson(`/api/hit-rate?hit=${encodeURIComponent(hit)}&block=${encodeURIComponent(block)}`);
        res2.textContent = `${data.rate.toFixed(1)} %`;
        diffShow.textContent = `当前差值: ${data.diff}`;
        setStatus(status2, "");
        updateChartHighlight(hit, data.rate);
    } catch (error) {
        res2.textContent = "-- %";
        diffShow.textContent = "等待输入...";
        setStatus(status2, "计算失败，请检查接口是否可用。", true);
        updateChartHighlight(null, null);
    }
}

async function initChart() {
    const chartData = await fetchJson("/api/hit-rate?chart=1");
    const ctx = document.getElementById("hitRateChart").getContext("2d");

    chart = new Chart(ctx, {
        type: "line",
        data: {
            datasets: [
                {
                    label: "命中率 (%)",
                    data: chartData.points.map((point) => ({ x: point.hit, y: point.rate })),
                    borderColor: "blue",
                    backgroundColor: "rgba(0,0,255,0.1)",
                    fill: true,
                    tension: 0.3,
                    pointRadius: 3
                },
                {
                    label: "输入点",
                    data: [],
                    type: "scatter",
                    pointBackgroundColor: "red",
                    pointRadius: 6,
                    showLine: false
                },
                {
                    label: "保底临界点 3661",
                    data: [{ x: 3661, y: 20 }],
                    type: "scatter",
                    pointBackgroundColor: "orange",
                    pointRadius: 6,
                    showLine: false
                },
                {
                    label: "缓升起点 3662",
                    data: [{ x: 3662, y: 20.1 }],
                    type: "scatter",
                    pointBackgroundColor: "yellow",
                    pointRadius: 6,
                    showLine: false
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true },
                tooltip: {
                    callbacks: {
                        label(context) {
                            return `命中值: ${context.parsed.x}, 命中率: ${context.parsed.y}%`;
                        }
                    }
                }
            },
            scales: {
                x: { type: "linear", title: { display: true, text: "命中值 (Hit)" } },
                y: { title: { display: true, text: "命中率 (%)" }, min: 0, max: 105 }
            }
        }
    });
}

function updateChartHighlight(hit, rate) {
    if (!chart) {
        return;
    }

    chart.data.datasets[1].data = hit === null ? [] : [{ x: hit, y: rate }];
    chart.update();
}

diffInput.addEventListener("input", calcByDiff);
hitInput.addEventListener("input", calcByValues);
blockInput.addEventListener("input", calcByValues);

initChart().catch(() => {
    setStatus(status1, "图表数据加载失败。", true);
    setStatus(status2, "图表数据加载失败。", true);
});
