/**
 * Dashboard Analisis Penjualan Ritel & E-Commerce (Superstore Dataset)
 * Menggunakan Chart.js v4 untuk visualisasi Line Chart, Bar Chart, dan Pie Chart.
 */

(function () {
  "use strict";

  const MONTH_LABELS = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];

  const MONTH_FULL_NAMES = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const state = {
    rawData: [],
    filteredData: [],
    year: "all",
    region: "all",
    segment: "all",
    searchQuery: "",
    lineMode: "sales_profit", // 'sales_profit' | 'yoy'
    barMode: "category",      // 'category' | 'sub_category'
    pieMode: "segment",       // 'segment' | 'region'
    theme: "light",
    charts: {
      line: null,
      bar: null,
      pie: null
    }
  };

  // Referensi elemen DOM
  const els = {
    yearFilter: document.getElementById("yearFilter"),
    regionFilter: document.getElementById("regionFilter"),
    segmentFilter: document.getElementById("segmentFilter"),
    resetFilterBtn: document.getElementById("resetFilterBtn"),
    recordCountBadge: document.getElementById("recordCountBadge"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeLabel: document.getElementById("themeLabel"),
    iconSun: document.getElementById("iconSun"),
    iconMoon: document.getElementById("iconMoon"),

    kpiSales: document.getElementById("kpiSales"),
    kpiSalesMeta: document.getElementById("kpiSalesMeta"),
    kpiProfit: document.getElementById("kpiProfit"),
    kpiMarginMeta: document.getElementById("kpiMarginMeta"),
    kpiOrders: document.getElementById("kpiOrders"),
    kpiQuantityMeta: document.getElementById("kpiQuantityMeta"),
    kpiAov: document.getElementById("kpiAov"),
    kpiTopCategoryMeta: document.getElementById("kpiTopCategoryMeta"),

    lineChartSubtitle: document.getElementById("lineChartSubtitle"),
    barChartTitle: document.getElementById("barChartTitle"),
    barChartSubtitle: document.getElementById("barChartSubtitle"),
    pieChartTitle: document.getElementById("pieChartTitle"),
    pieChartSubtitle: document.getElementById("pieChartSubtitle"),
    pieBreakdownList: document.getElementById("pieBreakdownList"),

    insightTopCategory: document.getElementById("insightTopCategory"),
    insightPeakMonth: document.getElementById("insightPeakMonth"),
    insightTopSegment: document.getElementById("insightTopSegment"),

    tableSearchInput: document.getElementById("tableSearchInput"),
    summaryTableBody: document.getElementById("summaryTableBody")
  };

  /* ---------- Formatter Utilitas ---------- */
  function formatUSD(value, compact = false) {
    const abs = Math.abs(value);
    const sign = value < 0 ? "-" : "";
    if (compact) {
      if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
      if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`;
      return `${sign}$${Math.round(abs)}`;
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(Math.round(value));
  }

  function formatPercent(value) {
    return `${value.toFixed(1)}%`;
  }

  function getPalette() {
    const isDark = state.theme === "dark";
    return {
      isDark,
      text: isDark ? "#e2e8f0" : "#1e293b",
      muted: isDark ? "#94a3b8" : "#64748b",
      grid: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.22)",
      surface: isDark ? "#111a2e" : "#ffffff",
      tooltipBg: isDark ? "#0f172a" : "#0f172a",
      tooltipText: "#f8fafc",
      indigo: isDark ? "#818cf8" : "#4f46e5",
      indigoSoft: isDark ? "rgba(129, 140, 248, 0.22)" : "rgba(79, 70, 229, 0.16)",
      teal: isDark ? "#2dd4bf" : "#0d9488",
      tealSoft: isDark ? "rgba(45, 212, 191, 0.22)" : "rgba(13, 148, 136, 0.15)",
      amber: isDark ? "#fbbf24" : "#d97706",
      sky: isDark ? "#38bdf8" : "#0284c7",
      rose: isDark ? "#fb7185" : "#e11d48",
      pieColors: isDark
        ? ["#818cf8", "#2dd4bf", "#fbbf24", "#38bdf8"]
        : ["#4f46e5", "#0d9488", "#d97706", "#0284c7"]
    };
  }

  /* ---------- Tema Terang / Gelap ---------- */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("superstore_dashboard_theme", theme);
    } catch (_) {
      // Abaikan jika storage dibatasi
    }

    if (theme === "dark") {
      els.iconSun.classList.remove("hidden");
      els.iconMoon.classList.add("hidden");
      els.themeLabel.textContent = "Mode Terang";
    } else {
      els.iconSun.classList.add("hidden");
      els.iconMoon.classList.remove("hidden");
      els.themeLabel.textContent = "Mode Gelap";
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = localStorage.getItem("superstore_dashboard_theme");
      if (stored === "dark" || stored === "light") {
        saved = stored;
      }
    } catch (_) {
      saved = "light";
    }
    applyTheme(saved);
  }

  /* ---------- Muat Dataset ---------- */
  async function loadDataset() {
    try {
      const response = await fetch("data/superstore_sales.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      if (Array.isArray(json) && json.length > 0) {
        return json;
      }
    } catch (_) {
      // Fallback ke dataset lokal ketika dibuka langsung via file://
    }
    return Array.isArray(window.SUPERSTORE_DATASET) ? window.SUPERSTORE_DATASET : [];
  }

  /* ---------- Filter Data ---------- */
  function getFilteredRecords(ignoreYear = false) {
    return state.rawData.filter((row) => {
      const matchYear = ignoreYear || state.year === "all" || String(row.year) === state.year;
      const matchRegion = state.region === "all" || row.region === state.region;
      const matchSegment = state.segment === "all" || row.segment === state.segment;
      return matchYear && matchRegion && matchSegment;
    });
  }

  /* ---------- Pembaruan KPI ---------- */
  function updateKPIs(data) {
    const totalSales = data.reduce((sum, r) => sum + r.sales, 0);
    const totalProfit = data.reduce((sum, r) => sum + r.profit, 0);
    const totalQty = data.reduce((sum, r) => sum + r.quantity, 0);
    const totalOrders = data.length;
    const margin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
    const aov = totalOrders > 0 ? totalSales / totalOrders : 0;

    // Kategori tertinggi
    const catTotals = {};
    data.forEach((r) => {
      catTotals[r.category] = (catTotals[r.category] || 0) + r.sales;
    });
    const topCategoryEntry = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];

    els.kpiSales.textContent = formatUSD(totalSales);
    els.kpiSalesMeta.innerHTML =
      state.year === "all"
        ? `<span class="kpi-pill kpi-pill-neutral">2022–2024</span> <span>Akumulasi 3 tahun</span>`
        : `<span class="kpi-pill kpi-pill-neutral">Tahun ${state.year}</span> <span>Periode terpilih</span>`;

    els.kpiProfit.textContent = formatUSD(totalProfit);
    els.kpiMarginMeta.innerHTML = `<span class="kpi-pill kpi-pill-positive">${formatPercent(margin)} Margin</span> <span>dari total penjualan</span>`;

    els.kpiOrders.textContent = formatNumber(totalOrders);
    els.kpiQuantityMeta.textContent = `${formatNumber(totalQty)} unit produk terjual`;

    els.kpiAov.textContent = formatUSD(aov);
    els.kpiTopCategoryMeta.textContent = topCategoryEntry
      ? `Kategori tertinggi: ${topCategoryEntry[0]}`
      : "Kategori tertinggi: -";

    els.recordCountBadge.textContent = `Menampilkan ${formatNumber(totalOrders)} transaksi`;
  }

  /* ---------- Visualisasi 1: Line Chart ---------- */
  function renderLineChart(data) {
    const canvas = document.getElementById("lineChart");
    const ctx = canvas.getContext("2d");
    const palette = getPalette();

    if (state.charts.line) {
      state.charts.line.destroy();
    }

    let datasets = [];

    if (state.lineMode === "sales_profit") {
      els.lineChartSubtitle.textContent =
        "Menampilkan tren total penjualan dan keuntungan dari Januari hingga Desember sesuai filter aktif.";

      const monthlySales = Array(12).fill(0);
      const monthlyProfit = Array(12).fill(0);

      data.forEach((r) => {
        const idx = r.month - 1;
        monthlySales[idx] += r.sales;
        monthlyProfit[idx] += r.profit;
      });

      const gradient = ctx.createLinearGradient(0, 0, 0, 310);
      gradient.addColorStop(0, palette.indigoSoft);
      gradient.addColorStop(1, "rgba(79, 70, 229, 0.0)");

      datasets = [
        {
          label: "Total Penjualan (USD)",
          data: monthlySales.map((v) => Math.round(v)),
          borderColor: palette.indigo,
          backgroundColor: gradient,
          fill: true,
          tension: 0.35,
          borderWidth: 2.8,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: palette.indigo,
          pointBorderColor: palette.surface,
          pointBorderWidth: 2
        },
        {
          label: "Total Keuntungan (USD)",
          data: monthlyProfit.map((v) => Math.round(v)),
          borderColor: palette.teal,
          backgroundColor: palette.tealSoft,
          fill: false,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: palette.teal,
          pointBorderColor: palette.surface,
          pointBorderWidth: 2
        }
      ];
    } else {
      els.lineChartSubtitle.textContent =
        "Membandingkan pertumbuhan penjualan bulanan antar tahun (2022, 2023, dan 2024) pada wilayah & segmen terpilih.";

      const yoyData = getFilteredRecords(true);
      const years = [2022, 2023, 2024];
      const colors = [palette.amber, palette.teal, palette.indigo];

      datasets = years.map((yr, i) => {
        const arr = Array(12).fill(0);
        yoyData
          .filter((r) => r.year === yr)
          .forEach((r) => {
            arr[r.month - 1] += r.sales;
          });
        const isHighlighted = state.year === "all" || Number(state.year) === yr;
        return {
          label: `Penjualan ${yr}`,
          data: arr.map((v) => Math.round(v)),
          borderColor: colors[i],
          backgroundColor: colors[i],
          fill: false,
          tension: 0.35,
          borderWidth: isHighlighted ? 2.8 : 1.5,
          borderDash: isHighlighted ? [] : [5, 5],
          pointRadius: isHighlighted ? 4 : 2,
          pointHoverRadius: 6,
          pointBackgroundColor: colors[i],
          pointBorderColor: palette.surface,
          pointBorderWidth: 1.5
        };
      });
    }

    state.charts.line = new Chart(ctx, {
      type: "line",
      data: {
        labels: MONTH_LABELS,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: {
          legend: {
            position: "top",
            align: "end",
            labels: {
              color: palette.text,
              usePointStyle: true,
              pointStyle: "circle",
              boxWidth: 8,
              padding: 16,
              font: {
                family: "Plus Jakarta Sans, sans-serif",
                size: 12,
                weight: "600"
              }
            }
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            padding: 12,
            cornerRadius: 10,
            displayColors: true,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                return `Bulan ${MONTH_FULL_NAMES[idx]}`;
              },
              label: (context) => ` ${context.dataset.label}: ${formatUSD(context.parsed.y)}`
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: "Bulan",
              color: palette.muted,
              font: { size: 12, weight: "600" }
            },
            grid: {
              display: false
            },
            ticks: {
              color: palette.muted,
              font: { size: 12 }
            }
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Nilai (USD)",
              color: palette.muted,
              font: { size: 12, weight: "600" }
            },
            grid: {
              color: palette.grid
            },
            ticks: {
              color: palette.muted,
              font: { size: 11 },
              callback: (value) => formatUSD(value, true)
            }
          }
        }
      }
    });
  }

  /* ---------- Visualisasi 2: Bar Chart ---------- */
  function renderBarChart(data) {
    const canvas = document.getElementById("barChart");
    const ctx = canvas.getContext("2d");
    const palette = getPalette();

    if (state.charts.bar) {
      state.charts.bar.destroy();
    }

    const isCategory = state.barMode === "category";
    const groupKey = isCategory ? "category" : "sub_category";

    els.barChartTitle.textContent = isCategory
      ? "Perbandingan Penjualan & Profit per Kategori"
      : "Top 8 Sub-Kategori Produk Berdasarkan Penjualan";
    els.barChartSubtitle.textContent = isCategory
      ? "Membandingkan performa total penjualan dan keuntungan antar kategori produk utama."
      : "Menampilkan 8 sub-kategori dengan nilai penjualan tertinggi beserta keuntungan masing-masing.";

    const grouped = {};
    data.forEach((r) => {
      const k = r[groupKey];
      if (!grouped[k]) grouped[k] = { sales: 0, profit: 0 };
      grouped[k].sales += r.sales;
      grouped[k].profit += r.profit;
    });

    let entries = Object.entries(grouped).sort((a, b) => b[1].sales - a[1].sales);
    if (!isCategory) {
      entries = entries.slice(0, 8);
    }

    const labels = entries.map(([name]) => name);
    const salesValues = entries.map(([, v]) => Math.round(v.sales));
    const profitValues = entries.map(([, v]) => Math.round(v.profit));

    state.charts.bar = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Penjualan (USD)",
            data: salesValues,
            backgroundColor: palette.indigo,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: isCategory ? 48 : 20
          },
          {
            label: "Keuntungan (USD)",
            data: profitValues,
            backgroundColor: palette.teal,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: isCategory ? 48 : 20
          }
        ]
      },
      options: {
        indexAxis: isCategory ? "x" : "y",
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: {
          legend: {
            position: "top",
            align: "end",
            labels: {
              color: palette.text,
              usePointStyle: true,
              pointStyle: "rectRounded",
              boxWidth: 10,
              padding: 14,
              font: {
                family: "Plus Jakarta Sans, sans-serif",
                size: 12,
                weight: "600"
              }
            }
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: (context) => {
                const val = isCategory ? context.parsed.y : context.parsed.x;
                return ` ${context.dataset.label}: ${formatUSD(val)}`;
              },
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const s = salesValues[idx] || 0;
                const p = profitValues[idx] || 0;
                const m = s > 0 ? (p / s) * 100 : 0;
                return `Margin Keuntungan: ${formatPercent(m)}`;
              }
            }
          }
        },
        scales: isCategory
          ? {
              x: {
                title: {
                  display: true,
                  text: "Kategori Produk",
                  color: palette.muted,
                  font: { size: 12, weight: "600" }
                },
                grid: { display: false },
                ticks: { color: palette.text, font: { size: 12, weight: "600" } }
              },
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: "Nilai (USD)",
                  color: palette.muted,
                  font: { size: 12, weight: "600" }
                },
                grid: { color: palette.grid },
                ticks: {
                  color: palette.muted,
                  font: { size: 11 },
                  callback: (value) => formatUSD(value, true)
                }
              }
            }
          : {
              x: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: "Nilai (USD)",
                  color: palette.muted,
                  font: { size: 12, weight: "600" }
                },
                grid: { color: palette.grid },
                ticks: {
                  color: palette.muted,
                  font: { size: 11 },
                  callback: (value) => formatUSD(value, true)
                }
              },
              y: {
                grid: { display: false },
                ticks: { color: palette.text, font: { size: 12, weight: "600" } }
              }
            }
      }
    });
  }

  /* ---------- Visualisasi 3: Pie Chart ---------- */
  function renderPieChart(data) {
    const canvas = document.getElementById("pieChart");
    const ctx = canvas.getContext("2d");
    const palette = getPalette();

    if (state.charts.pie) {
      state.charts.pie.destroy();
    }

    const isSegment = state.pieMode === "segment";
    const dimKey = isSegment ? "segment" : "region";

    els.pieChartTitle.textContent = isSegment
      ? "Proporsi Penjualan per Segmen Pelanggan"
      : "Proporsi Penjualan per Wilayah (Region)";
    els.pieChartSubtitle.textContent = isSegment
      ? "Menunjukkan komposisi persentase kontribusi setiap segmen terhadap total penjualan."
      : "Menunjukkan distribusi kontribusi penjualan pada keempat wilayah pemasaran.";

    const grouped = {};
    data.forEach((r) => {
      const k = r[dimKey];
      grouped[k] = (grouped[k] || 0) + r.sales;
    });

    const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, val]) => sum + val, 0);

    const labels = entries.map(([name]) => name);
    const values = entries.map(([, val]) => Math.round(val));
    const colors = labels.map((_, idx) => palette.pieColors[idx % palette.pieColors.length]);

    state.charts.pie = new Chart(ctx, {
      type: "pie",
      data: {
        labels,
        datasets: [
          {
            label: "Penjualan (USD)",
            data: values,
            backgroundColor: colors,
            borderColor: palette.surface,
            borderWidth: 3,
            hoverOffset: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: palette.text,
              usePointStyle: true,
              pointStyle: "circle",
              boxWidth: 9,
              padding: 14,
              font: {
                family: "Plus Jakarta Sans, sans-serif",
                size: 12,
                weight: "600"
              }
            }
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: (context) => {
                const val = context.parsed;
                const pct = total > 0 ? (val / total) * 100 : 0;
                return ` ${context.label}: ${formatUSD(val)} (${formatPercent(pct)})`;
              }
            }
          }
        }
      }
    });

    // Rincian persentase terstruktur di bawah Pie Chart
    els.pieBreakdownList.innerHTML = entries
      .map(([name, val], idx) => {
        const pct = total > 0 ? (val / total) * 100 : 0;
        return `
          <li>
            <div class="pie-row-top">
              <span class="pie-label-wrap">
                <span class="pie-dot" style="background:${colors[idx]}"></span>
                <span>${name}</span>
              </span>
              <span class="pie-pct mono">${formatPercent(pct)}</span>
            </div>
            <div class="pie-val mono">${formatUSD(val)}</div>
          </li>
        `;
      })
      .join("");
  }

  /* ---------- Insight Otomatis ---------- */
  function updateInsights(data) {
    if (!data.length) {
      els.insightTopCategory.textContent = "Tidak ada data pada kombinasi filter saat ini.";
      els.insightPeakMonth.textContent = "Silakan ubah atau reset filter untuk melihat tren.";
      els.insightTopSegment.textContent = "Tidak ada data segmen yang cocok.";
      return;
    }

    const totalSales = data.reduce((sum, r) => sum + r.sales, 0);

    // 1. Kategori terbaik
    const catMap = {};
    data.forEach((r) => {
      if (!catMap[r.category]) catMap[r.category] = { sales: 0, profit: 0 };
      catMap[r.category].sales += r.sales;
      catMap[r.category].profit += r.profit;
    });
    const [topCat, topCatStat] = Object.entries(catMap).sort((a, b) => b[1].sales - a[1].sales)[0];
    const catShare = (topCatStat.sales / totalSales) * 100;
    const catMargin = (topCatStat.profit / topCatStat.sales) * 100;
    els.insightTopCategory.innerHTML =
      `Kategori <strong>${topCat}</strong> memimpin dengan penjualan <strong>${formatUSD(topCatStat.sales)}</strong> (${formatPercent(catShare)} dari total) dan margin keuntungan ${formatPercent(catMargin)}.`;

    // 2. Bulan puncak
    const monthTotals = Array(12).fill(0);
    data.forEach((r) => {
      monthTotals[r.month - 1] += r.sales;
    });
    let peakIdx = 0;
    monthTotals.forEach((v, idx) => {
      if (v > monthTotals[peakIdx]) peakIdx = idx;
    });
    const avgMonth = totalSales / 12;
    const diffPct = avgMonth > 0 ? ((monthTotals[peakIdx] - avgMonth) / avgMonth) * 100 : 0;
    els.insightPeakMonth.innerHTML =
      `Puncak penjualan terjadi pada bulan <strong>${MONTH_FULL_NAMES[peakIdx]}</strong> sebesar <strong>${formatUSD(monthTotals[peakIdx])}</strong>, atau ${formatPercent(diffPct)} di atas rata-rata bulanan.`;

    // 3. Segmen & Wilayah terbesar
    const segMap = {};
    const regMap = {};
    data.forEach((r) => {
      segMap[r.segment] = (segMap[r.segment] || 0) + r.sales;
      regMap[r.region] = (regMap[r.region] || 0) + r.sales;
    });
    const [topSeg, topSegVal] = Object.entries(segMap).sort((a, b) => b[1] - a[1])[0];
    const [topReg, topRegVal] = Object.entries(regMap).sort((a, b) => b[1] - a[1])[0];
    els.insightTopSegment.innerHTML =
      `Segmen <strong>${topSeg}</strong> menyumbang <strong>${formatPercent((topSegVal / totalSales) * 100)}</strong> total penjualan, sementara wilayah <strong>${topReg}</strong> menjadi pasar terbesar (${formatPercent((topRegVal / totalSales) * 100)}).`;
  }

  /* ---------- Tabel Ringkasan Sub-Kategori ---------- */
  function renderSummaryTable(data) {
    const query = state.searchQuery.trim().toLowerCase();
    const map = {};

    data.forEach((r) => {
      const key = `${r.sub_category}|${r.category}`;
      if (!map[key]) {
        map[key] = {
          sub_category: r.sub_category,
          category: r.category,
          orders: 0,
          quantity: 0,
          sales: 0,
          profit: 0
        };
      }
      map[key].orders += 1;
      map[key].quantity += r.quantity;
      map[key].sales += r.sales;
      map[key].profit += r.profit;
    });

    const rows = Object.values(map)
      .filter((row) => {
        if (!query) return true;
        return (
          row.sub_category.toLowerCase().includes(query) ||
          row.category.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.sales - a.sales);

    if (!rows.length) {
      els.summaryTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 24px; color: var(--text-muted);">
            Tidak ada sub-kategori yang cocok dengan pencarian "${state.searchQuery}".
          </td>
        </tr>
      `;
      return;
    }

    els.summaryTableBody.innerHTML = rows
      .map((row) => {
        const margin = row.sales > 0 ? (row.profit / row.sales) * 100 : 0;
        const catClass =
          row.category === "Technology"
            ? "cat-technology"
            : row.category === "Furniture"
            ? "cat-furniture"
            : "cat-office";
        const marginClass =
          margin >= 15 ? "margin-high" : margin >= 6 ? "margin-mid" : "margin-low";

        return `
          <tr>
            <td><strong>${row.sub_category}</strong></td>
            <td><span class="cat-badge ${catClass}">${row.category}</span></td>
            <td class="num">${formatNumber(row.orders)}</td>
            <td class="num">${formatNumber(row.quantity)}</td>
            <td class="num">${formatUSD(row.sales)}</td>
            <td class="num">${formatUSD(row.profit)}</td>
            <td class="num"><span class="margin-pill ${marginClass}">${formatPercent(margin)}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  /* ---------- Ekspor CSV ---------- */
  function exportFilteredCSV() {
    const rows = state.filteredData;
    if (!rows.length) return;

    const headers = [
      "order_id", "order_date", "year", "month",
      "region", "segment", "category", "sub_category",
      "sales", "profit", "quantity", "discount"
    ];

    const lines = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => `"${String(r[h]).replace(/"/g, '""')}"`).join(","))
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `superstore_sales_${state.year}_${state.region.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /* ---------- Render Seluruh Dashboard ---------- */
  function updateDashboard() {
    state.filteredData = getFilteredRecords(false);
    updateKPIs(state.filteredData);
    renderLineChart(state.filteredData);
    renderBarChart(state.filteredData);
    renderPieChart(state.filteredData);
    updateInsights(state.filteredData);
    renderSummaryTable(state.filteredData);
  }

  /* ---------- Event Listener ---------- */
  function bindEvents() {
    els.yearFilter.addEventListener("change", (e) => {
      state.year = e.target.value;
      updateDashboard();
    });

    els.regionFilter.addEventListener("change", (e) => {
      state.region = e.target.value;
      updateDashboard();
    });

    els.segmentFilter.addEventListener("change", (e) => {
      state.segment = e.target.value;
      updateDashboard();
    });

    els.resetFilterBtn.addEventListener("click", () => {
      state.year = "all";
      state.region = "all";
      state.segment = "all";
      state.searchQuery = "";
      els.yearFilter.value = "all";
      els.regionFilter.value = "all";
      els.segmentFilter.value = "all";
      els.tableSearchInput.value = "";
      updateDashboard();
    });

    els.tableSearchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderSummaryTable(state.filteredData);
    });

    els.exportCsvBtn.addEventListener("click", exportFilteredCSV);

    els.themeToggleBtn.addEventListener("click", () => {
      const nextTheme = state.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      renderLineChart(state.filteredData);
      renderBarChart(state.filteredData);
      renderPieChart(state.filteredData);
    });

    // Tombol mode Line Chart
    document.querySelectorAll("[data-line-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-line-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.lineMode = btn.dataset.lineMode;
        renderLineChart(state.filteredData);
      });
    });

    // Tombol mode Bar Chart
    document.querySelectorAll("[data-bar-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-bar-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.barMode = btn.dataset.barMode;
        renderBarChart(state.filteredData);
      });
    });

    // Tombol mode Pie Chart
    document.querySelectorAll("[data-pie-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-pie-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.pieMode = btn.dataset.pieMode;
        renderPieChart(state.filteredData);
      });
    });
  }

  /* ---------- Inisialisasi Aplikasi ---------- */
  async function init() {
    initTheme();
    bindEvents();
    state.rawData = await loadDataset();
    updateDashboard();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
