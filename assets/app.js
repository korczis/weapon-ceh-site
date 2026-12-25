// Mounts ECharts figures from each element's own embedded data (data-series),
// so every chart is derived from the page's data, never typed here. Uses the
// self-hosted global `echarts` (loaded separately), re-inits Flowbite, and
// honours reduced motion and dark mode. Plain script, not a module.
(function () {
  var brand = '#7e3af2';
  var palette = ['#7e3af2', '#1a56db', '#16bdca', '#e74694', '#9061f9', '#047481'];
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function textColor() { return isDark() ? '#9ca3af' : '#4b5563'; }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function build(el) {
    if (!window.echarts) return;
    var kind = el.dataset.chart;
    var data = JSON.parse(el.dataset.series);
    var chart = window.echarts.init(el, null, { renderer: 'svg' });
    var option;
    if (kind === 'coverage') {
      var pct = data.percent;
      option = {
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
    } else if (kind === 'frameworks') {
      option = {
        animation: !reduce,
        tooltip: { trigger: 'item' },
        grid: { left: 150, right: 24, top: 10, bottom: 10 },
        xAxis: { type: 'value', minInterval: 1, axisLabel: { color: textColor() },
          splitLine: { lineStyle: { color: isDark() ? '#374151' : '#e5e7eb' } } },
        yAxis: { type: 'category', data: data.map(function (d) { return d.name; }), axisLabel: { color: textColor() } },
        series: [{ type: 'bar', barWidth: '55%',
          data: data.map(function (d, i) { return { value: d.value, itemStyle: { color: palette[i % palette.length] } }; }) }]
      };
    }
    if (option) chart.setOption(option);
    addEventListener('resize', function () { chart.resize(); });
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-chart]');
    for (var i = 0; i < nodes.length; i++) build(nodes[i]);
    if (window.initFlowbite) window.initFlowbite();
  }
  if (document.readyState !== 'loading') boot();
  else addEventListener('DOMContentLoaded', boot);
})();
