const dataPoints = [
    { d: -15763, r: 20.0 }, { d: -12943, r: 20.0 }, { d: -12224, r: 20.0 }, { d: -12102, r: 21.0 },
    { d: -11694, r: 23.8 }, { d: -11200, r: 28.2 }, { d: -10950, r: 30.4 }, { d: -10321, r: 35.7 },
    { d: -9754, r: 40.2 }, { d: -9187, r: 44.5 }, { d: -8758, r: 47.6 }, { d: -8508, r: 49.4 },
    { d: -8191, r: 51.6 }, { d: -7476, r: 56.4 }, { d: -7387, r: 57.0 }, { d: -7076, r: 59.0 },
    { d: -6700, r: 61.4 }, { d: -6109, r: 65.0 }, { d: -5418, r: 69.0 }, { d: -4946, r: 71.6 },
    { d: -4486, r: 74.1 }, { d: -4245, r: 75.4 }, { d: -3968, r: 76.8 }, { d: -3661, r: 78.4 },
    { d: -3264, r: 80.4 }, { d: -3042, r: 81.5 }, { d: -2721, r: 83.0 }, { d: -2429, r: 84.4 },
    { d: -1526, r: 88.5 }, { d: -1152, r: 90.2 }, { d: -822, r: 91.6 }, { d: -504, r: 92.9 },
    { d: -345, r: 93.6 }, { d: -265, r: 93.9 }, { d: -207, r: 94.2 }, { d: -12, r: 94.9 },
    { d: 0, r: 95.0 }, { d: 485, r: 96.9 }, { d: 656, r: 97.6 }, { d: 720, r: 97.9 },
    { d: 984, r: 98.9 }, { d: 1145, r: 99.5 }, { d: 1204, r: 99.7 }, { d: 1239, r: 99.9 },
    { d: 1262, r: 99.9 }, { d: 1263, r: 100.0 }
];

function interpolate(diff) {
    if (diff <= dataPoints[0].d) {
        return dataPoints[0].r;
    }

    if (diff >= dataPoints[dataPoints.length - 1].d) {
        return dataPoints[dataPoints.length - 1].r;
    }

    for (let i = 0; i < dataPoints.length - 1; i += 1) {
        const current = dataPoints[i];
        const next = dataPoints[i + 1];

        if (diff >= current.d && diff <= next.d) {
            const ratio = (diff - current.d) / (next.d - current.d);
            return current.r + ratio * (next.r - current.r);
        }
    }

    return dataPoints[dataPoints.length - 1].r;
}

module.exports = (req, res) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");

    if ("chart" in req.query) {
        res.status(200).json({
            points: dataPoints.map((point) => ({
                hit: point.d + 15763,
                rate: point.r
            }))
        });
        return;
    }

    if ("diff" in req.query) {
        const diff = Number.parseFloat(req.query.diff);
        if (!Number.isFinite(diff)) {
            res.status(400).json({ error: "diff must be a number" });
            return;
        }

        res.status(200).json({
            diff: Math.round(diff),
            rate: Number(interpolate(diff).toFixed(1))
        });
        return;
    }

    if ("hit" in req.query && "block" in req.query) {
        const hit = Number.parseFloat(req.query.hit);
        const block = Number.parseFloat(req.query.block);

        if (!Number.isFinite(hit) || !Number.isFinite(block)) {
            res.status(400).json({ error: "hit and block must be numbers" });
            return;
        }

        const diff = hit - block;
        res.status(200).json({
            diff: Math.round(diff),
            rate: Number(interpolate(diff).toFixed(1))
        });
        return;
    }

    res.status(400).json({ error: "missing required parameters" });
};
