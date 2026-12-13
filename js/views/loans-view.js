/* ==========================================================================
   FINMASTER SPA VIEW: SỔ CHO VAY & QUẢN LÝ NỢ (#screen-loans)
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["loans"] = () => `        <!-- ======================================================================
           TAB: SỔ CHO VAY & VAY NỢ CHUYÊN SÂU (#screen-loans)
           ====================================================================== -->
        <section class="screen-view" id="screen-loans">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Trang chủ">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Sổ Cho Vay &amp; Nợ</div>
          </div>

          <!-- Adaptive Hero Summary Card -->
          <div class="editorial-card theme-hero-sync loans-hero-card" style="padding: 15px 16px; margin-bottom: 10px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:10px;">
              <div style="min-width:0;">
                <div id="loansHeroTopLabel" style="font-size:0.68rem;font-weight:700;opacity:0.86;display:flex;align-items:center;gap:5px;">
                  <i data-lucide="hand-coins" style="width:13px;height:13px"></i>
                  <span>Đang cho vay (Còn phải thu)</span>
                </div>
                <div id="loansHeroMainAmount" class="privacy-sensitive" style="font-size:1.78rem;font-weight:900;letter-spacing:-0.03em;margin-top:2px;">0 ₫</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
                <span class="tx-badge" id="loansOverdueCountBadge" style="background:rgba(15,23,42,0.34);color:#ffffff;border:1px solid rgba(255,255,255,0.22);font-size:0.62rem;font-weight:800;padding:3px 9px;border-radius:99px;">0 quá hạn</span>
                <span id="loansNetBalancePill" class="privacy-sensitive" style="font-size:0.6rem;font-weight:700;opacity:0.88;">Ròng: 0 ₫</span>
              </div>
            </div>

            <div class="loans-hero-metrics-grid">
              <div class="loans-hero-metric">
                <span class="lhm-lbl">Đã thu (+lãi)</span>
                <span class="lhm-val privacy-sensitive" id="loansHeroCollected">+0 ₫</span>
              </div>
              <div class="loans-hero-metric">
                <span class="lhm-lbl">Tôi đang đi vay</span>
                <span class="lhm-val privacy-sensitive" id="loansHeroBorrowRemain">0 ₫</span>
              </div>
              <div class="loans-hero-metric">
                <span class="lhm-lbl">Lãi dự kiến</span>
                <span class="lhm-val privacy-sensitive" id="loansHeroExpectedInterest">+0 ₫</span>
              </div>
            </div>
          </div>

          <!-- Quick Insight & Export Strip -->
          <div class="loan-insight-strip" id="loansQuickInsightBar" style="display:none;"></div>

          <!-- Filter Tabs & Search -->
          <div class="segmented-control has-glider loans-mode-tabs" id="loansModeTabs" style="margin-bottom: 8px">
            <button type="button" class="segment-btn active" data-lmode="lend" onclick="setLoansTabMode('lend')">Cho vay</button>
            <button type="button" class="segment-btn" data-lmode="borrow" onclick="setLoansTabMode('borrow')">Đi vay</button>
            <button type="button" class="segment-btn" data-lmode="overdue" onclick="setLoansTabMode('overdue')">Quá hạn</button>
            <button type="button" class="segment-btn" data-lmode="settled" onclick="setLoansTabMode('settled')">Đã xong</button>
          </div>

          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <div class="tx-search-box" style="flex:1">
              <i data-lucide="search" style="width:14px;height:14px;color:var(--text-secondary)"></i>
              <input type="text" id="loansSearchInput" class="mini-search-input" placeholder="Tìm người vay, SĐT, ghi chú..." oninput="setLoansSearchQuery(this.value)" />
            </div>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openLoanFormModal()" style="height:36px;padding:0 12px;border-radius:12px;flex-shrink:0;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Tạo mới</span>
            </button>
          </div>

          <!-- Grouped Borrower Cards & Ledger -->
          <div id="loansCardsContainer"></div>
        </section>
`;
