// Mounts ECharts figures from each element's own embedded data (data-series),
// so every chart is derived from the page's data, never typed here. Uses the
// self-hosted global `echarts` (loaded separately), re-themes on dark/light
// toggle, re-inits Flowbite, and honours reduced motion. Plain script, not a module.
(function () {
  var brand = '#7e3af2';
  var palette = ['#7e3af2', '#1a56db', '#16bdca', '#e74694', '#9061f9', '#047481'];
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function textColor() { return isDark() ? '#9ca3af' : '#4b5563'; }
  function gridColor() { return isDark() ? '#374151' : '#e5e7eb'; }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var charts = [];

  function optionFor(el) {
    var kind = el.dataset.chart;
    var data = JSON.parse(el.dataset.series);
    if (kind === 'coverage') {
      var pct = data.percent;
      return {
        animation: !reduce,
        series: [{
          type: 'pie', radius: ['62%', '85%'], silent: true, label: { show: false },
          data: [
            { value: pct, name: 'Covered', itemStyle: { color: brand } },
            { value: 100 - pct, name: 'Exposed', itemStyle: { color: isDark() ? '#374151' : '#e5e7eb' } }
          ]
        }],
        graphic: { type: 'text', left: 'center', top: 'center',
          style: { text: pct + '%', fontSize: 34, fontWeight: 700, fill: isDark() ? '#f9fafb' : '#111827' } }
      };
    }
    if (kind === 'frameworks') {
      return {
        animation: !reduce,
        tooltip: { trigger: 'item' },
        grid: { left: 150, right: 24, top: 10, bottom: 10 },
        xAxis: { type: 'value', minInterval: 1, axisLabel: { color: textColor() }, splitLine: { lineStyle: { color: gridColor() } } },
        yAxis: { type: 'category', data: data.map(function (d) { return d.name; }), axisLabel: { color: textColor() } },
        series: [{ type: 'bar', barWidth: '55%',
          data: data.map(function (d, i) { return { value: d.value, itemStyle: { color: palette[i % palette.length] } }; }) }]
      };
    }
    return null;
  }

  function render() {
    if (!window.echarts) return;
    charts.forEach(function (c) { c.dispose(); });
    charts = [];
    document.querySelectorAll('[data-chart]').forEach(function (el) {
      var opt = optionFor(el);
      if (!opt) return;
      var chart = window.echarts.init(el, null, { renderer: 'svg' });
      chart.setOption(opt);
      charts.push(chart);
    });
  }

  function boot() {
    render();
    if (window.initFlowbite) window.initFlowbite();
    // Re-theme charts when the dark class toggles.
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].attributeName === 'class') { render(); break; }
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', function () { charts.forEach(function (c) { c.resize(); }); });
  }
  if (document.readyState !== 'loading') boot();
  else addEventListener('DOMContentLoaded', boot);
})();
