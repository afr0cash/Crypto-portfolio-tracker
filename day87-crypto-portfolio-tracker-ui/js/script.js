// Crypto Portfolio Tracker UI

class CryptoPortfolio {
  constructor() {
    this.portfolio = [];
    this.cryptoPrices = {}; // Simulated current prices
    this.init();
  }

  init() {
    this.loadPortfolio();
    this.setupEventListeners();
    this.updatePrices();
    this.render();
  }

  setupEventListeners() {
    const form = document.getElementById("coin-form");
    form.addEventListener("submit", (e) => this.handleAddCoin(e));

    const refreshBtn = document.getElementById("refresh-btn");
    refreshBtn.addEventListener("click", () => this.updatePrices());
  }

  handleAddCoin(e) {
    e.preventDefault();

    const symbol = document.getElementById("coin-symbol").value.trim().toUpperCase();
    const amount = parseFloat(document.getElementById("coin-amount").value);
    const buyPrice = parseFloat(document.getElementById("coin-price").value);

    if (!symbol || !amount || !buyPrice) {
      alert("Please fill in all fields");
      return;
    }

    if (amount <= 0 || buyPrice <= 0) {
      alert("Amount and price must be greater than 0");
      return;
    }

    // Check if coin already exists
    const existingIndex = this.portfolio.findIndex(
      (coin) => coin.symbol === symbol
    );

    if (existingIndex !== -1) {
      // Update existing coin
      const existing = this.portfolio[existingIndex];
      const totalAmount = existing.amount + amount;
      const totalCost = existing.amount * existing.buyPrice + amount * buyPrice;
      const avgPrice = totalCost / totalAmount;

      this.portfolio[existingIndex] = {
        ...existing,
        amount: totalAmount,
        buyPrice: avgPrice,
      };
    } else {
      // Add new coin
      this.portfolio.push({
        id: Date.now().toString(),
        symbol,
        amount,
        buyPrice,
      });
    }

    this.savePortfolio();
    this.updatePrices();
    this.render();
    form.reset();
  }

  deleteCoin(id) {
    if (confirm("Are you sure you want to remove this coin from your portfolio?")) {
      this.portfolio = this.portfolio.filter((coin) => coin.id !== id);
      this.savePortfolio();
      this.render();
    }
  }

  loadPortfolio() {
    const stored = localStorage.getItem("crypto-portfolio");
    if (stored) {
      this.portfolio = JSON.parse(stored);
    } else {
      this.loadDemoPortfolio();
    }
  }

  loadDemoPortfolio() {
    this.portfolio = [
      {
        id: "1",
        symbol: "BTC",
        amount: 0.5,
        buyPrice: 42000,
      },
      {
        id: "2",
        symbol: "ETH",
        amount: 5.0,
        buyPrice: 2800,
      },
      {
        id: "3",
        symbol: "BNB",
        amount: 20.0,
        buyPrice: 320,
      },
      {
        id: "4",
        symbol: "SOL",
        amount: 100.0,
        buyPrice: 95,
      },
      {
        id: "5",
        symbol: "ADA",
        amount: 5000.0,
        buyPrice: 0.45,
      },
    ];
    this.savePortfolio();
  }

  savePortfolio() {
    localStorage.setItem("crypto-portfolio", JSON.stringify(this.portfolio));
  }

  // Simulate price updates (in real app, this would fetch from an API)
  updatePrices() {
    const priceChanges = {};
    this.portfolio.forEach((coin) => {
      // Simulate price changes between -5% and +5%
      const changePercent = (Math.random() - 0.5) * 10;
      const currentPrice = coin.buyPrice * (1 + changePercent / 100);
      priceChanges[coin.symbol] = {
        current: currentPrice,
        change24h: changePercent,
      };
    });
    this.cryptoPrices = priceChanges;
    this.render();
  }

  getCoinName(symbol) {
    const names = {
      BTC: "Bitcoin",
      ETH: "Ethereum",
      BNB: "Binance Coin",
      SOL: "Solana",
      ADA: "Cardano",
      XRP: "Ripple",
      DOGE: "Dogecoin",
      DOT: "Polkadot",
      MATIC: "Polygon",
      AVAX: "Avalanche",
      LINK: "Chainlink",
      UNI: "Uniswap",
      LTC: "Litecoin",
      ATOM: "Cosmos",
      ALGO: "Algorand",
    };
    return names[symbol] || symbol;
  }

  formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  formatNumber(value, decimals = 2) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }

  calculatePortfolioStats() {
    let totalValue = 0;
    let totalCost = 0;
    let totalChange24h = 0;
    let totalValue24h = 0;

    this.portfolio.forEach((coin) => {
      const price = this.cryptoPrices[coin.symbol];
      if (price) {
        const value = coin.amount * price.current;
        const cost = coin.amount * coin.buyPrice;
        const change24h = price.change24h;
        const value24h = coin.amount * price.current * (1 - change24h / 100);

        totalValue += value;
        totalCost += cost;
        totalValue24h += value24h;
      }
    });

    const totalPL = totalValue - totalCost;
    const plPercentage = totalCost > 0 ? (totalPL / totalCost) * 100 : 0;
    const dailyChange = totalValue24h > 0 ? ((totalValue - totalValue24h) / totalValue24h) * 100 : 0;
    const dailyAmount = totalValue - totalValue24h;

    return {
      totalValue,
      totalCost,
      totalPL,
      plPercentage,
      dailyChange,
      dailyAmount,
    };
  }

  render() {
    this.renderStats();
    this.renderTable();
    this.renderDistribution();
  }

  renderStats() {
    const stats = this.calculatePortfolioStats();

    document.getElementById("total-value").textContent = this.formatCurrency(stats.totalValue);
    
    const totalChangeEl = document.getElementById("total-change");
    totalChangeEl.className = `stat-change ${stats.dailyChange >= 0 ? "positive" : "negative"}`;
    totalChangeEl.innerHTML = `
      <span class="change-value">${stats.dailyChange >= 0 ? "+" : ""}${this.formatNumber(stats.dailyChange)}%</span>
      <span class="change-amount">${stats.dailyAmount >= 0 ? "+" : ""}${this.formatCurrency(stats.dailyAmount)}</span>
    `;

    const dailyChangeEl = document.getElementById("daily-change");
    dailyChangeEl.textContent = `${stats.dailyChange >= 0 ? "+" : ""}${this.formatNumber(stats.dailyChange)}%`;
    dailyChangeEl.style.color = stats.dailyChange >= 0 ? "var(--accent-green)" : "var(--accent-red)";
    document.getElementById("daily-amount").textContent = `${stats.dailyAmount >= 0 ? "+" : ""}${this.formatCurrency(stats.dailyAmount)}`;

    const totalPLEl = document.getElementById("total-pl");
    totalPLEl.textContent = this.formatCurrency(stats.totalPL);
    totalPLEl.style.color = stats.totalPL >= 0 ? "var(--accent-green)" : "var(--accent-red)";
    document.getElementById("pl-percentage").textContent = `${stats.plPercentage >= 0 ? "+" : ""}${this.formatNumber(stats.plPercentage)}%`;
    document.getElementById("pl-percentage").style.color = stats.plPercentage >= 0 ? "var(--accent-green)" : "var(--accent-red)";

    document.getElementById("coins-count").textContent = `${this.portfolio.length} ${this.portfolio.length === 1 ? "coin" : "coins"}`;
  }

  renderTable() {
    const tbody = document.getElementById("coins-table-body");
    const emptyState = document.getElementById("empty-state");

    if (this.portfolio.length === 0) {
      tbody.innerHTML = "";
      emptyState.classList.add("show");
      return;
    }

    emptyState.classList.remove("show");

    tbody.innerHTML = this.portfolio
      .map((coin) => {
        const price = this.cryptoPrices[coin.symbol];
        if (!price) return "";

        const currentPrice = price.current;
        const value = coin.amount * currentPrice;
        const cost = coin.amount * coin.buyPrice;
        const pl = value - cost;
        const plPercentage = ((pl / cost) * 100).toFixed(2);
        const change24h = price.change24h;

        const colors = [
          "var(--accent-blue)",
          "var(--accent-green)",
          "var(--accent-purple)",
          "var(--accent-orange)",
          "var(--accent-yellow)",
          "var(--accent-red)",
        ];
        const colorIndex = this.portfolio.indexOf(coin) % colors.length;

        return `
      <tr>
        <td>
          <div class="coin-info">
            <div class="coin-symbol">${coin.symbol}</div>
            <div class="coin-name">${this.getCoinName(coin.symbol)}</div>
          </div>
        </td>
        <td>
          <span class="price">${this.formatCurrency(currentPrice)}</span>
        </td>
        <td>
          <span class="holdings">${this.formatNumber(coin.amount, 8)}</span>
        </td>
        <td>
          <span class="value">${this.formatCurrency(value)}</span>
        </td>
        <td>
          <span class="change ${change24h >= 0 ? "positive" : "negative"}">
            ${change24h >= 0 ? "+" : ""}${this.formatNumber(change24h)}%
          </span>
        </td>
        <td>
          <span class="pl ${pl >= 0 ? "positive" : "negative"}">
            ${pl >= 0 ? "+" : ""}${this.formatCurrency(pl)}
            <span style="display: block; font-size: 11px; opacity: 0.7; margin-top: 2px;">
              ${plPercentage >= 0 ? "+" : ""}${plPercentage}%
            </span>
          </span>
        </td>
        <td>
          <div class="actions">
            <button class="action-btn delete" onclick="portfolio.deleteCoin('${coin.id}')" title="Delete">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `;
      })
      .join("");
  }

  renderDistribution() {
    const stats = this.calculatePortfolioStats();
    const container = document.getElementById("distribution-chart");

    if (this.portfolio.length === 0 || stats.totalValue === 0) {
      container.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 20px;">No data to display</div>';
      return;
    }

    const colors = [
      "var(--accent-blue)",
      "var(--accent-green)",
      "var(--accent-purple)",
      "var(--accent-orange)",
      "var(--accent-yellow)",
      "var(--accent-red)",
    ];

    container.innerHTML = this.portfolio
      .map((coin, index) => {
        const price = this.cryptoPrices[coin.symbol];
        if (!price) return "";

        const value = coin.amount * price.current;
        const percentage = (value / stats.totalValue) * 100;
        const color = colors[index % colors.length];

        return `
      <div class="distribution-item">
        <div class="distribution-label">
          <span class="distribution-symbol">${coin.symbol}</span>
        </div>
        <div class="distribution-bar-container">
          <div class="distribution-bar" style="width: ${percentage}%; background: ${color};"></div>
        </div>
        <div class="distribution-percentage">${this.formatNumber(percentage)}%</div>
      </div>
    `;
      })
      .join("");
  }
}

// Initialize the portfolio tracker
const portfolio = new CryptoPortfolio();

// Simulate price updates every 30 seconds
setInterval(() => {
  portfolio.updatePrices();
}, 30000);

