/* ==========================================================================
   FINMASTER SPA VIEW: QUẢN LÝ MUA TRẢ GÓP (#screen-installments)
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["installments"] = () => `        <!-- ======================================================================
           TAB: QUẢN LÝ MUA TRẢ GÓP (#screen-installments)
           ====================================================================== -->
        <section class="screen-view" id="screen-installments">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Trang chủ">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Mua Trả Góp</div>
          </div>

          <!-- Hero Summary Card (Theme-Synced + Monthly Budget Burden) -->
          <div class="editorial-card theme-hero-sync installments-hero-card" style="padding: 15px 16px; margin-bottom: 10px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
              <div>
                <div class="hero-sub-label" style="font-size:0.68rem;font-weight:700;display:flex;align-items:center;gap:5px;">
                  <i data-lucide="credit-card" style="width:13px;height:13px"></i>
                  <span>Dư nợ trả góp còn lại</span>
                </div>
                <div id="installmentsHeroRemain" class="privacy-sensitive" style="font-size:1.78rem;font-weight:900;letter-spacing:-0.03em;margin-top:2px;">0 ₫</div>
              </div>
              <span class="tx-badge" id="installmentsDueSoonBadge" style="background:rgba(8,16,28,0.34);color:#ffffff;border:1px solid rgba(255,255,255,0.22);font-size:0.62rem;font-weight:800;padding:3px 9px;border-radius:99px;">0 kỳ sắp tới</span>
            </div>

            <div class="loans-hero-metrics-grid">
              <div class="loans-hero-metric">
                <span class="lhm-lbl">Đóng mỗi tháng</span>
                <span class="lhm-val privacy-sensitive" id="installmentsHeroMonthlyTotal">0 ₫</span>
              </div>
              <div class="loans-hero-metric">
                <span class="lhm-lbl">Đã thanh toán</span>
                <span class="lhm-val privacy-sensitive" id="installmentsHeroPaidTotal">0 ₫</span>
              </div>
              <div class="loans-hero-metric">
                <span class="lhm-lbl">Lãi / phí chênh</span>
                <span class="lhm-val privacy-sensitive" id="installmentsHeroExtraCost">+0 ₫</span>
              </div>
            </div>

            <div class="inst-burden-wrap">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.62rem;font-weight:700;">
                <span>Áp lực trả góp / Ngân sách tháng</span>
                <span id="installmentsBurdenLabel">0%</span>
              </div>
              <div class="inst-burden-track">
                <div class="inst-burden-fill" id="installmentsBurdenBarFill" style="width:0%"></div>
              </div>
            </div>
          </div>

          <!-- Filter Tabs -->
          <div class="segmented-control has-glider" id="installmentsModeTabs" style="margin-bottom: 8px">
            <button type="button" class="segment-btn active" data-imode="active" onclick="setInstallmentsTabMode('active')">Đang góp</button>
            <button type="button" class="segment-btn" data-imode="due" onclick="setInstallmentsTabMode('due')">Sắp / Quá hạn</button>
            <button type="button" class="segment-btn" data-imode="settled" onclick="setInstallmentsTabMode('settled')">Đã xong</button>
          </div>

          <!-- Search & Create Action Bar -->
          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <div class="tx-search-box" style="flex:1">
              <i data-lucide="search" style="width:14px;height:14px;color:var(--text-secondary)"></i>
              <input type="text" id="installmentsSearchInput" class="mini-search-input" placeholder="Tìm sản phẩm, ngân hàng, thẻ..." oninput="setInstallmentsSearchQuery(this.value)" />
            </div>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openInstallmentFormModal()" style="height:36px;padding:0 12px;border-radius:12px;flex-shrink:0;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Thêm gói</span>
            </button>
          </div>

          <!-- Installments Cards List -->
          <div id="installmentsListContainer"></div>
        </section>
`;
