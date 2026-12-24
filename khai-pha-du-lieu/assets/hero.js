/* K-means chạy lặp lại ở đầu trang. */
(function () {
  const pts = Cluster.DATA.five();
  let seed = 14, cents, labels, t = 0;
  const p = new UI.Plot(UI.$("#hero"), (q) => {
    if (labels) q.regions(cents);
    pts.forEach((x, i) => q.dot(x, labels ? UI.COLORS[labels[i]] : UI.NEUTRAL));
    cents.forEach((c, i) => q.centroid(c, UI.COLORS[i]));
  });
  function init() { cents = Cluster.initCentroids(pts, 5, "plus", Cluster.rng(seed++)); labels = null; t = 0; }
  init();
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (still) { const m = Cluster.bestKmeans(pts, 5, 10); cents = m.cents; labels = m.labels; }
  else setInterval(() => {
    if (document.hidden) return;
    if (t > 11) { init(); return p.draw(); }
    if (t % 2 === 0) labels = Cluster.assign(pts, cents);
    else cents = Cluster.update(pts, labels, cents);
    t++; p.draw();
  }, 900);
  p.draw();
})();
