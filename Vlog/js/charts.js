/* ============================================================
   CHARTS.JS — Chart.js Visualizations
   Blog/Vlog: Deforestación en Áncash, Perú
   ============================================================ */

const DataCharts = (() => {
  'use strict';

  let _charts = [];

  // Get theme colors based on current mode
  function _getColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const style = getComputedStyle(document.body);
    
    return {
      text: style.getPropertyValue('--color-text').trim() || (isDark ? '#E8EDE8' : '#212121'),
      textMuted: style.getPropertyValue('--color-text-muted').trim() || (isDark ? '#778877' : '#888888'),
      grid: style.getPropertyValue('--color-border').trim() || (isDark ? '#2A352A' : '#E0DDD5'),
      primary: style.getPropertyValue('--color-primary').trim() || (isDark ? '#4CAF50' : '#2E7D32'),
      danger: style.getPropertyValue('--color-danger').trim() || '#C62828',
      warning: style.getPropertyValue('--color-warning').trim() || '#F57F17',
      info: style.getPropertyValue('--color-info').trim() || '#0277BD',
      earth: style.getPropertyValue('--color-earth').trim() || '#5D4037',
    };
  }

  /**
   * Set global Chart.js defaults to match the theme.
   */
  function _setChartDefaults(colors) {
    if (typeof Chart === 'undefined') return;
    
    Chart.defaults.color = colors.textMuted;
    Chart.defaults.font.family = getComputedStyle(document.body).getPropertyValue('--font-body').trim() || "'Inter', sans-serif";
    Chart.defaults.plugins.tooltip.backgroundColor = getComputedStyle(document.body).getPropertyValue('--color-surface').trim();
    Chart.defaults.plugins.tooltip.titleColor = colors.text;
    Chart.defaults.plugins.tooltip.bodyColor = colors.text;
    Chart.defaults.plugins.tooltip.borderColor = colors.grid;
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
  }

  /**
   * Render the Forest Loss Area chart (Line Chart)
   */
  function _renderLossChart(ctx, data, colors) {
    if (!ctx || !data || !data.forestLoss) return;

    const years = data.forestLoss.data.map(d => d.year);
    const hectares = data.forestLoss.data.map(d => d.hectares);

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [{
          label: 'Hectáreas perdidas',
          data: hectares,
          borderColor: colors.danger,
          backgroundColor: 'rgba(198, 40, 40, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: colors.danger,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: colors.grid, drawBorder: false }
          },
          y: {
            grid: { color: colors.grid, drawBorder: false },
            beginAtZero: false,
            ticks: {
              callback: function(value) { return value.toLocaleString('es-PE'); }
            }
          }
        },
        interaction: {
          mode: 'index',
          intersect: false,
        }
      }
    });

    _charts.push(chart);
  }

  /**
   * Render the Causes of Deforestation chart (Doughnut Chart)
   */
  function _renderCausesChart(ctx, data, colors) {
    if (!ctx || !data || !data.causes) return;

    const labels = data.causes.data.map(d => d.cause);
    const percentages = data.causes.data.map(d => d.percentage);

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: percentages,
          backgroundColor: [
            '#F5A623', // Agricultura permanente (naranja)
            '#F8E71C', // Agricultura itinerante (amarillo)
            '#4A148C', // Otras perturb. (morado oscuro)
            '#E57373', // Procesos extractivos (rojo claro)
            '#795548', // Incendio forestal (marrón)
            '#4CAF50', // Explotación forestal (verde)
            '#BA68C8'  // Infraestructura (lila)
          ],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: colors.text }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let val = context.raw;
                let unit = val >= 1000 ? 'Mha' : 'kha';
                let displayVal = val >= 1000 ? (val / 1000).toFixed(1) : val;
                return ` ${context.label}: ${displayVal} ${unit}`;
              }
            }
          }
        }
      }
    });

    _charts.push(chart);
  }

  /**
   * Initialize and render all charts.
   */
  async function init() {
    if (typeof Chart === 'undefined') {
      console.warn('[DataCharts] Chart.js is not loaded.');
      return;
    }

    const data = await DataProvider.getStats();
    if (!data) return;

    const colors = _getColors();
    _setChartDefaults(colors);

    const lossCtx = document.getElementById('chart-loss');
    const causesCtx = document.getElementById('chart-causes');

    _renderLossChart(lossCtx, data, colors);
    _renderCausesChart(causesCtx, data, colors);

    // Re-render on theme change
    document.addEventListener('theme-changed', updateTheme);
  }

  /**
   * Update charts when theme changes.
   */
  function updateTheme() {
    const colors = _getColors();
    _setChartDefaults(colors);
    
    _charts.forEach(chart => {
      // Update scales grid colors
      if (chart.options.scales) {
        if (chart.options.scales.x) chart.options.scales.x.grid.color = colors.grid;
        if (chart.options.scales.y) chart.options.scales.y.grid.color = colors.grid;
      }
      
      // Update legend color
      if (chart.options.plugins && chart.options.plugins.legend) {
         chart.options.plugins.legend.labels.color = colors.text;
      }
      
      chart.update();
    });
  }

  return { init, updateTheme };
})();
