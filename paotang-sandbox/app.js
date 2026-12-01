(() => {
  "use strict";

  // Default App State
  const DEFAULT_STATE = {
    tokens: 10000,
    xp: 2450,
    streak: 5,
    level: 1,
    quests: {
      1: false,
      2: false,
      3: false
    },
    holdings: {}, // assetId -> { units: number, avgPrice: number }
    history: []
  };

  const ASSETS = [
    {
      id: "set50",
      code: "SET50 Index Fund",
      name: "กองทุนดัชนีหุ้นไทย 50 อันดับแรก",
      tag: "หุ้นไทย",
      icon: "📈",
      price: 1420.50,
      change: "+0.85%",
      isUp: true
    },
    {
      id: "bond_sb",
      code: "พันธบัตร สบม. วอลเล็ต",
      name: "รุ่นสุขกันเถอะเรา (อายุ 3 ปี)",
      tag: "เสี่ยงต่ำมาก",
      icon: "📜",
      price: 1000.00,
      change: "+0.10%",
      isUp: true
    },
    {
      id: "gold",
      code: "Gold Online (USD/XAU)",
      name: "ทองคำออนไลน์แท้ 99.99%",
      tag: "สินทรัพย์ทางเลือก",
      icon: "🥇",
      price: 4250.00,
      change: "-0.32%",
      isUp: false
    },
    {
      id: "tech_us",
      code: "US Tech Giants ETF",
      name: "หุ้นเทคโนโลยีระดับโลก สหรัฐฯ",
      tag: "ต่างประเทศ",
      icon: "🌐",
      price: 2150.20,
      change: "+1.45%",
      isUp: true
    }
  ];

  const LESSONS = {
    bond: {
      title: "พันธบัตร สบม. คืออะไร?",
      content: `
        <h4>ทำความเข้าใจใน 1 นาที</h4>
        <p><strong>พันธบัตรออมทรัพย์ (สบม.)</strong> คือ การที่เราให้รัฐบาลกู้ยืมเงิน โดยรัฐบาลสัญญาว่าจะจ่ายดอกเบี้ยให้เราอย่างสม่ำเสมอตามระยะเวลาที่กำหนด (เช่น ทุก 3 เดือน) และคืนเงินต้นทั้งหมดเมื่อครบกำหนดสัญญา</p>
        <h4>ข้อดีสำหรับมือใหม่</h4>
        <ul>
          <li><strong>ความเสี่ยงต่ำมาก:</strong> มีรัฐบาลไทยค้ำประกันเงินต้นและดอกเบี้ยเต็มจำนวน</li>
          <li><strong>ผลตอบแทนแน่นอน:</strong> ดอกเบี้ยคงที่ ไม่ผันผวนตามตลาดหุ้น</li>
          <li><strong>เริ่มต้นง่าย:</strong> ในเป๋าตังซื้อได้เริ่มต้นเพียง 100 บาท</li>
        </ul>
        <button class="btn-action-primary" style="margin-top:14px;" onclick="claimLessonReward(100)">รับรางวัล 100 XP</button>
      `
    },
    fund: {
      title: "กองทุนรวม: ทางลัดสำหรับคนไม่มีเวลา",
      content: `
        <h4>กองทุนรวมทำงานอย่างไร?</h4>
        <p>เปรียบเสมือนการ "ลงขัน" ของนักลงทุนหลายๆ คน โดยมี <strong>ผู้จัดการกองทุนมืออาชีพ</strong> นำเงินก้อนนี้ไปกระจายลงทุนในสินทรัพย์ต่างๆ เช่น หุ้นชั้นนำ พันธบัตร หรืออสังหาริมทรัพย์ ตามนโยบายที่ตกลงกันไว้</p>
        <h4>ทำไมถึงเหมาะกับมือใหม่?</h4>
        <ul>
          <li>มีมืออาชีพคอยบริหารจัดการให้</li>
          <li>เงินน้อยก็กระจายความเสี่ยงได้หลายบริษัทพร้อมกัน</li>
        </ul>
        <button class="btn-action-primary" style="margin-top:14px;" onclick="claimLessonReward(150)">รับรางวัล 150 XP</button>
      `
    },
    dca: {
      title: "เทคนิคออมสม่ำเสมอ DCA",
      content: `
        <h4>DCA (Dollar Cost Averaging)</h4>
        <p>คือการลงทุนด้วยจำนวนเงินเท่าๆ กันเป็นประจำในทุกงวด (เช่น ทุกวันที่ 1 ของเดือน) โดยไม่สนใจว่าราคาตลาดตอนนั้นจะขึ้นหรือลง</p>
        <p>ช่วยตัดอารมณ์ความกลัว-ความโลภ และทำให้ได้ต้นทุนเฉลี่ยที่สมเหตุสมผลในระยะยาว</p>
        <button class="btn-action-primary" style="margin-top:14px;" onclick="claimLessonReward(120)">รับรางวัล 120 XP</button>
      `
    }
  };

  let state = loadState();
  let currentTradingAsset = ASSETS[0];
  let tradeMode = "buy"; // "buy" | "sell"

  function loadState() {
    try {
      const saved = localStorage.getItem("paotang_sandbox_data");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function saveState() {
    try {
      localStorage.setItem("paotang_sandbox_data", JSON.stringify(state));
    } catch (e) {}
    renderUI();
  }

  function showToast(msg) {
    const toast = document.getElementById("toastNotification");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  // Calculate Portfolio
  function calcPortfolio() {
    let holdingsVal = 0;
    for (const [id, data] of Object.entries(state.holdings)) {
      const asset = ASSETS.find(a => a.id === id);
      if (asset && data.units > 0) {
        holdingsVal += data.units * asset.price;
      }
    }
    const totalVal = state.tokens + holdingsVal;
    return {
      cash: state.tokens,
      holdingsVal: holdingsVal,
      totalVal: totalVal
    };
  }

  function renderUI() {
    // 1. User Header Stats
    document.getElementById("userTokens").textContent = state.tokens.toLocaleString();
    document.getElementById("userXP").textContent = state.xp.toLocaleString();
    document.getElementById("streakDays").textContent = `${state.streak} วัน`;
    
    // Level & Tier
    const tierName = state.xp >= 3500 ? "นักลงทุนระดับกลาง ›" : (state.xp >= 2000 ? "นักลงทุนมือโปรฝึกหัด ›" : "นักลงทุนมือใหม่ ›");
    document.getElementById("userTierName").textContent = tierName;

    // 2. Quests
    let completedQuests = 0;
    for (let i = 1; i <= 3; i++) {
      const isDone = Boolean(state.quests[i]);
      const item = document.querySelector(`.quest-item[data-quest="${i}"]`);
      if (item) {
        item.classList.toggle("done", isDone);
      }
      if (isDone) completedQuests++;
    }
    document.getElementById("questCountBadge").textContent = `${completedQuests}/3`;

    // Roadmap Progress
    const totalPct = Math.min(100, Math.round((state.xp / 4000) * 100));
    document.getElementById("totalProgPercent").textContent = `${totalPct}%`;
    document.getElementById("totalProgressBar").style.width = `${totalPct}%`;

    // 3. Trading & Portfolio
    const port = calcPortfolio();
    document.getElementById("portTotalValue").textContent = port.totalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById("portCash").textContent = port.cash.toLocaleString();
    document.getElementById("portHoldingsVal").textContent = Math.round(port.holdingsVal).toLocaleString();

    // 4. Rewards Tab
    document.getElementById("rewardTokensDisplay").textContent = state.tokens.toLocaleString();
    document.getElementById("rewardTierDisplay").textContent = `Lv.${state.level} (${state.xp} XP)`;

    // 5. Profile Tab
    document.getElementById("profileLevelText").textContent = `Lv.${state.level}`;
    document.getElementById("profileXPText").textContent = `${state.xp.toLocaleString()} / 3,000 XP`;
    const expFillPct = Math.min(100, Math.round((state.xp / 3000) * 100));
    document.getElementById("profileXPBar").style.width = `${expFillPct}%`;

    // Render Assets in Trading
    renderAssetsList();
    renderHoldingsList();
  }

  function renderAssetsList() {
    const container = document.getElementById("assetListContainer");
    if (!container) return;
    container.innerHTML = ASSETS.map(asset => `
      <div class="asset-item-card" onclick="openTradeModal('${asset.id}')">
        <div class="a-left">
          <div class="a-icon">${asset.icon}</div>
          <div class="a-info">
            <h5>${asset.code}</h5>
            <span class="a-tag-badge">${asset.tag}</span>
          </div>
        </div>
        <div class="a-right">
          <span class="a-price-str">${asset.price.toLocaleString()} Token</span>
          <span class="ticker-change" style="color: ${asset.isUp ? '#10b981' : '#ef4444'}">${asset.change}</span>
          <button class="a-btn-trade" onclick="event.stopPropagation(); openTradeModal('${asset.id}')">ซื้อ-ขาย</button>
        </div>
      </div>
    `).join("");
  }

  function renderHoldingsList() {
    const container = document.getElementById("holdingsListContainer");
    if (!container) return;

    const holdingKeys = Object.keys(state.holdings).filter(k => state.holdings[k].units > 0.0001);
    if (holdingKeys.length === 0) {
      container.innerHTML = `
        <div class="empty-holdings">
          <span>ยังไม่มีสินทรัพย์ในพอร์ต กด "ซื้อ" สินทรัพย์ด้านบนเพื่อเริ่มฝึกฝน</span>
        </div>
      `;
      return;
    }

    container.innerHTML = holdingKeys.map(id => {
      const asset = ASSETS.find(a => a.id === id);
      const data = state.holdings[id];
      const currentVal = data.units * asset.price;
      const profit = currentVal - (data.units * data.avgPrice);
      const profitPct = ((profit / (data.units * data.avgPrice)) * 100).toFixed(2);
      const isProfit = profit >= 0;

      return `
        <div class="asset-item-card" onclick="openTradeModal('${asset.id}')">
          <div class="a-left">
            <div class="a-icon">${asset.icon}</div>
            <div class="a-info">
              <h5>${asset.code}</h5>
              <span class="a-tag-badge">ถือครอง ${data.units.toFixed(4)} หน่วย</span>
            </div>
          </div>
          <div class="a-right">
            <span class="a-price-str">${Math.round(currentVal).toLocaleString()} Token</span>
            <span class="ticker-change" style="color: ${isProfit ? '#10b981' : '#ef4444'}">
              ${isProfit ? '+' : ''}${profitPct}% (${profit.toFixed(1)})
            </span>
          </div>
        </div>
      `;
    }).join("");
  }

  // Switch Bottom Navigation Tabs
  window.switchTab = function(tabId) {
    document.querySelectorAll(".tab-view").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));

    const targetTab = document.getElementById(tabId);
    if (targetTab) targetTab.classList.add("active");

    const navBtn = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
    if (navBtn) navBtn.classList.add("active");

    // Scroll to top of view
    document.getElementById("mainScrollArea").scrollTop = 0;
  };

  // Trade Modal Controls
  window.openTradeModal = function(assetId) {
    currentTradingAsset = ASSETS.find(a => a.id === assetId) || ASSETS[0];
    document.getElementById("modalAssetTitle").textContent = `${currentTradingAsset.name}`;
    document.getElementById("modalAssetCode").textContent = `${currentTradingAsset.icon} ${currentTradingAsset.code}`;
    document.getElementById("modalAssetPrice").textContent = `${currentTradingAsset.price.toLocaleString()} Token`;
    document.getElementById("modalAssetChange").textContent = currentTradingAsset.change;
    document.getElementById("modalAssetChange").style.color = currentTradingAsset.isUp ? "#10b981" : "#ef4444";
    
    setTradeMode("buy");
    document.getElementById("tradeAmountInput").value = "1000";
    updateEstimatedUnits();
    document.getElementById("tradeModal").hidden = false;
  };

  window.closeTradeModal = function() {
    document.getElementById("tradeModal").hidden = true;
  };

  function setTradeMode(mode) {
    tradeMode = mode;
    document.getElementById("btnModeBuy").classList.toggle("active", mode === "buy");
    document.getElementById("btnModeSell").classList.toggle("active", mode === "sell");
    document.getElementById("btnConfirmTrade").textContent = mode === "buy" ? "ยืนยันการซื้อ (จำลอง)" : "ยืนยันการขาย (จำลอง)";
    document.getElementById("btnConfirmTrade").style.background = mode === "buy" ? "#10b981" : "#ef4444";
    updateEstimatedUnits();
  }

  function updateEstimatedUnits() {
    const amt = parseFloat(document.getElementById("tradeAmountInput").value) || 0;
    if (currentTradingAsset.price > 0) {
      const units = (amt / currentTradingAsset.price).toFixed(4);
      document.getElementById("estimatedUnits").textContent = `${units} หน่วย`;
    }
  }

  window.setTradeAmount = function(val) {
    const input = document.getElementById("tradeAmountInput");
    if (val === 'max') {
      if (tradeMode === "buy") {
        input.value = Math.floor(state.tokens);
      } else {
        const held = state.holdings[currentTradingAsset.id]?.units || 0;
        input.value = Math.floor(held * currentTradingAsset.price);
      }
    } else {
      input.value = (parseFloat(input.value) || 0) + val;
    }
    updateEstimatedUnits();
  };

  // Confirm Buy/Sell
  function executeTrade() {
    const amt = parseFloat(document.getElementById("tradeAmountInput").value) || 0;
    if (amt <= 0) {
      showToast("กรุณาระบุจำนวน Token ที่ถูกต้อง");
      return;
    }

    if (tradeMode === "buy") {
      if (state.tokens < amt) {
        showToast("Token ไม่เพียงพอสำหรับซื้อ!");
        return;
      }
      const units = amt / currentTradingAsset.price;
      state.tokens -= amt;
      
      if (!state.holdings[currentTradingAsset.id]) {
        state.holdings[currentTradingAsset.id] = { units: 0, avgPrice: currentTradingAsset.price };
      }
      const cur = state.holdings[currentTradingAsset.id];
      cur.units += units;
      
      // Auto complete Quest #2
      if (!state.quests[2]) {
        state.quests[2] = true;
        state.tokens += 500;
        showToast("🎉 สำเร็จเควส: ลองลงทุนจำลอง! ได้รับ +500 Token");
      } else {
        showToast(`ซื้อ ${currentTradingAsset.code} สำเร็จ!`);
      }
    } else {
      // SELL
      const cur = state.holdings[currentTradingAsset.id] || { units: 0 };
      const maxSellTokens = cur.units * currentTradingAsset.price;
      if (amt > maxSellTokens) {
        showToast("คุณมีสินทรัพย์ไม่เพียงพอสำหรับขาย!");
        return;
      }
      const unitsToSell = amt / currentTradingAsset.price;
      cur.units -= unitsToSell;
      state.tokens += amt;
      showToast(`ขาย ${currentTradingAsset.code} รับ ${amt.toLocaleString()} Token แล้ว`);
    }

    saveState();
    closeTradeModal();
  }

  // Lessons
  window.openLessonModal = function(key) {
    const lesson = LESSONS[key];
    if (!lesson) return;
    document.getElementById("lessonTitle").textContent = lesson.title;
    document.getElementById("lessonBody").innerHTML = lesson.content;
    document.getElementById("lessonModal").hidden = false;
  };

  window.closeLessonModal = function() {
    document.getElementById("lessonModal").hidden = true;
  };

  window.claimLessonReward = function(xpGain) {
    state.xp += xpGain;
    if (!state.quests[1]) {
      state.quests[1] = true;
    }
    showToast(`ได้รับ +${xpGain} XP จากการเรียนรู้! 🎓`);
    closeLessonModal();
    saveState();
  };

  // Quests Check Toggle
  function toggleQuest(qId) {
    state.quests[qId] = !state.quests[qId];
    if (state.quests[qId]) {
      if (qId === 1) state.xp += 100;
      if (qId === 2) state.tokens += 500;
      if (qId === 3) state.xp += 50;
      showToast(`สำเร็จภารกิจข้อ ${qId} แล้ว! ✨`);
    }
    saveState();
  }

  // Rewards
  window.redeemReward = function(name, cost) {
    if (state.tokens < cost) {
      showToast("Token ไม่พอสำหรับแลกรางวัลนี้");
      return;
    }
    state.tokens -= cost;
    showToast(`แลกรับ "${name}" สำเร็จ! ส่งโค้ดเข้า SMS แล้ว 🎁`);
    saveState();
  };

  window.redeemBadge = function(name, xpReq) {
    if (state.xp < xpReq) {
      showToast(`ต้องใช้ ${xpReq} XP เพื่อปลดล็อก`);
      return;
    }
    showToast(`ปลดล็อก "${name}" สำเร็จแล้ว! 🎖️`);
  };

  // Setup Event Listeners
  function initListeners() {
    // Navigation bar
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const tabId = btn.getAttribute("data-tab");
        switchTab(tabId);
      });
    });

    // Quick Action Buttons
    document.getElementById("btnGoTrading").addEventListener("click", () => switchTab("tabTrading"));
    document.getElementById("btnGoLearn").addEventListener("click", () => switchTab("tabLearn"));
    document.getElementById("btnGoQuests").addEventListener("click", () => switchTab("tabHome"));
    document.getElementById("btnGoRewards").addEventListener("click", () => switchTab("tabRewards"));
    document.getElementById("btnViewAllMarket").addEventListener("click", () => switchTab("tabTrading"));
    document.getElementById("userProfileTrigger").addEventListener("click", () => switchTab("tabProfile"));

    // Trade Mode buttons
    document.getElementById("btnModeBuy").addEventListener("click", () => setTradeMode("buy"));
    document.getElementById("btnModeSell").addEventListener("click", () => setTradeMode("sell"));
    document.getElementById("btnConfirmTrade").addEventListener("click", executeTrade);
    document.getElementById("tradeAmountInput").addEventListener("input", updateEstimatedUnits);

    // Quests click
    document.querySelectorAll(".quest-item").forEach(item => {
      item.addEventListener("click", () => {
        const qId = parseInt(item.getAttribute("data-quest"));
        toggleQuest(qId);
      });
    });

    // Weekly Quest
    document.getElementById("btnWeeklyQuest").addEventListener("click", () => {
      showToast("🏆 พิชิต 7 วันต่อเนื่องเพื่อรับเหรียญทองพิเศษ!");
    });

    // Roadmap node click
    document.querySelectorAll(".roadmap-node").forEach(node => {
      node.addEventListener("click", () => {
        const lv = node.getAttribute("data-level");
        const title = node.querySelector(".node-title").textContent;
        showToast(`ระดับ Lv.${lv}: ${title}`);
      });
    });

    // Presentation cheat buttons
    document.getElementById("btnAddTokens").addEventListener("click", () => {
      state.tokens += 10000;
      saveState();
      showToast("เติม +10,000 Token จำลองแล้ว 🪙");
    });

    document.getElementById("btnResetData").addEventListener("click", () => {
      if (confirm("ต้องการรีเซ็ตข้อมูลทดสอบกลับเป็นค่าเริ่มต้นใช่ไหม?")) {
        state = JSON.parse(JSON.stringify(DEFAULT_STATE));
        saveState();
        showToast("รีเซ็ตข้อมูลเรียบร้อย!");
      }
    });

    // Clock simulation
    function updateClock() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      document.getElementById("statusClock").textContent = `${h}:${m}`;
    }
    updateClock();
    setInterval(updateClock, 30000);
  }

  // Boot
  initListeners();
  renderUI();
})();
