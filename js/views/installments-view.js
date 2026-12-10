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

          <!-- Hero Summary Card (Theme-Synced) -->
          <div class="editorial-card theme-hero-sync installments-hero-card" style="padding: 15px 16px; margin-bottom: 10px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
              <div>
                <div class="hero-sub-label" style="font-size:0.68rem;font-weight:700;display:flex;align-items:center;gap:5px;">
                  <i data-lucide="credit-card" style="width:13px;height:13px"></i>
                  Dư nợ trả góp còn lại
                </div>
                <div id="installmentsHeroRemain" class="privacy-sensitive" style="font-size:1.75rem;font-weight:800;letter-spacing:-0.03em;margin-top:2px;">0 ₫</div>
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

        <!-- MODAL: TẠO / SỬA GÓI MUA TRẢ GÓP -->
        <div class="modal-overlay" id="installmentFormModal">
          <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 92vh">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header">
              <div class="sheet-title" id="instFormModalTitle">Thêm khoản mua trả góp</div>
              <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('installmentFormModal')">
                <i data-lucide="x" style="width:18px;height:18px"></i>
              </button>
            </div>
            <div class="sheet-body" style="padding-bottom: 20px">
              <input type="hidden" id="instFormId" />

              <div class="form-group" style="margin-bottom:10px;">
                <label class="form-label">Sản phẩm / Món đồ mua trả góp</label>
                <input type="text" class="form-input" id="instItemInput" placeholder="VD: iPhone 16 Pro, Laptop, Xe máy..." />
                <div class="quick-chips-strip" style="margin-top:6px;">
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstItemPreset('Điện thoại')">📱 Điện thoại</button>
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstItemPreset('Laptop')">💻 Laptop</button>
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstItemPreset('Xe máy')">🛵 Xe máy</button>
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstItemPreset('Đồ gia dụng')">🏠 Gia dụng</button>
                </div>
              </div>

              <div class="form-group" style="margin-bottom:10px;">
                <label class="form-label">Đơn vị / Thẻ / Ví trả sau</label>
                <input type="text" class="form-input" id="instProviderInput" placeholder="VD: Thẻ tín dụng 0%, Kredivo, Home Credit..." />
                <div class="quick-chips-strip" style="margin-top:6px;">
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstProviderPreset('Thẻ tín dụng 0%')">💳 Thẻ 0%</button>
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstProviderPreset('SPayLater / Kredivo')">🛒 Ví trả sau</button>
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstProviderPreset('Home Credit')">🏦 Home Credit</button>
                  <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstProviderPreset('FE / HD Saison')">📄 Công ty TC</button>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Giá sản phẩm (₫)</label>
                  <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="instPriceInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateInstallmentFormPreview();" style="font-size:1.05rem;height:42px;" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Trả trước (₫)</label>
                  <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="instDownPayInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateInstallmentFormPreview();" style="font-size:1.05rem;height:42px;" />
                </div>
              </div>

              <div class="form-group" style="margin-bottom:10px;">
                <label class="form-label">Số kỳ góp (tháng)</label>
                <div style="display:flex;gap:8px;align-items:center;">
                  <input type="number" min="1" max="120" value="12" class="form-input" id="instMonthsInput" oninput="updateInstallmentFormPreview()" style="width:76px;text-align:center;font-weight:800;" />
                  <div class="quick-chips-strip" style="flex:1;margin:0;">
                    <button type="button" class="chip-btn quick-chip-btn" onclick="setInstMonthsPreset(3)">3T</button>
                    <button type="button" class="chip-btn quick-chip-btn" onclick="setInstMonthsPreset(6)">6T</button>
                    <button type="button" class="chip-btn quick-chip-btn" onclick="setInstMonthsPreset(9)">9T</button>
                    <button type="button" class="chip-btn quick-chip-btn" onclick="setInstMonthsPreset(12)">12T</button>
                    <button type="button" class="chip-btn quick-chip-btn" onclick="setInstMonthsPreset(18)">18T</button>
                    <button type="button" class="chip-btn quick-chip-btn" onclick="setInstMonthsPreset(24)">24T</button>
                  </div>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Cách tính góp</label>
                  <select class="form-input" id="instRateModeSelect" onchange="handleInstRateModeChange()">
                    <option value="zero">0% lãi (Chia đều)</option>
                    <option value="monthly_amt">Nhập tiền góp/tháng</option>
                    <option value="flat_pct">Lãi phẳng %/tháng</option>
                  </select>
                </div>
                <div class="form-group" style="margin-bottom:0" id="instRateOrMonthlyBox">
                  <label class="form-label" id="instRateOrMonthlyLbl">Lãi / Phí</label>
                  <input type="text" inputmode="decimal" class="form-input" id="instRateOrMonthlyInput" value="0" oninput="updateInstallmentFormPreview()" placeholder="0" />
                </div>
              </div>

              <!-- Live Preview Breakdown Card -->
              <div class="surface-inset-box installment-inset-box" id="instModalCalcPreview" style="padding:10px 12px;margin-bottom:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div>
                  <div style="font-size:0.62rem;color:var(--text-muted);font-weight:700;">Mỗi tháng phải đóng</div>
                  <div id="instPrevMonthlyVal" style="font-size:0.95rem;font-weight:900;color:var(--primary)">0 ₫</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.62rem;color:var(--text-muted);font-weight:700;">Tổng lãi &amp; phí chênh</div>
                  <div id="instPrevInterestVal" style="font-size:0.88rem;font-weight:800;color:var(--expense)">+0 ₫</div>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Đã đóng (kỳ)</label>
                  <input type="number" min="0" max="120" value="0" class="form-input" id="instPaidMonthsInput" oninput="updateInstallmentFormPreview()" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ngày đóng/tháng</label>
                  <input type="number" min="1" max="28" value="10" class="form-input" id="instDueDayInput" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ngày bắt đầu</label>
                  <input type="date" class="form-input" id="instStartDateInput" />
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ví thanh toán</label>
                  <select class="form-input" id="instWalletSelect"></select>
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ghi sổ khoản trả trước?</label>
                  <select class="form-input" id="instSyncDownTxSelect">
                    <option value="1">Có (Ghi chi trả trước)</option>
                    <option value="0">Chỉ theo dõi lịch góp</option>
                  </select>
                </div>
              </div>

              <div class="swipe-container compact" id="swipeInstallmentFormConfirm" data-no-sheet-drag="true">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt sang phải để lưu gói góp</div>
                <div class="swipe-thumb"><i data-lucide="arrow-right" style="width:18px;height:18px"></i></div>
              </div>
            </div>
          </div>
        </div>
`;
