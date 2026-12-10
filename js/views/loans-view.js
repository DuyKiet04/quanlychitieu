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

          <!-- Hero Summary Card -->
          <div class="editorial-card theme-hero-sync loans-hero-card" style="padding: 15px 16px; margin-bottom: 10px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
              <div>
                <div style="font-size:0.68rem;font-weight:700;opacity:0.84;display:flex;align-items:center;gap:4px;">
                  <i data-lucide="hand-coins" style="width:12px;height:12px"></i>
                  Đang cho vay (Còn phải thu)
                </div>
                <div id="loansHeroMainAmount" class="privacy-sensitive" style="font-size:1.75rem;font-weight:800;letter-spacing:-0.03em;margin-top:2px;">0 ₫</div>
              </div>
              <span class="tx-badge" id="loansOverdueCountBadge" style="background:rgba(255,255,255,0.2);color:#fff;font-size:0.62rem;font-weight:800;padding:3px 8px;border-radius:99px;">0 quá hạn</span>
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

        <!-- MODAL: TẠO / SỬA KHOẢN CHO VAY HOẶC ĐI VAY -->
        <div class="modal-overlay" id="loanFormModal">
          <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 92vh">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header">
              <div class="sheet-title" id="loanFormModalTitle">Thêm khoản cho vay</div>
              <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('loanFormModal')">
                <i data-lucide="x" style="width:18px;height:18px"></i>
              </button>
            </div>
            <div class="sheet-body" style="padding-bottom: 20px">
              <input type="hidden" id="loanFormId" />

              <div class="segmented-control has-glider" id="loanDirSegmented" style="margin-bottom:12px;">
                <button type="button" class="segment-btn active" id="loanDirLendBtn" onclick="setLoanFormDirection('lend')">Tôi cho vay (Thu)</button>
                <button type="button" class="segment-btn" id="loanDirBorrowBtn" onclick="setLoanFormDirection('borrow')">Tôi đi vay (Trả)</button>
              </div>

              <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Tên người liên quan</label>
                  <input type="text" class="form-input" id="loanPersonInput" placeholder="Vd: Anh Nam, Minh..." />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">SĐT / Biệt danh</label>
                  <input type="text" class="form-input" id="loanPhoneInput" placeholder="09xx... (tuỳ chọn)" />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Số tiền gốc (VNĐ)</label>
                <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="loanAmountInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
                <div class="quick-chips-strip" data-target-input="loanAmountInput" style="margin-top:6px">
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="500000">500k</button>
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="1000000">1 Tr</button>
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="2000000">2 Tr</button>
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="5000000">5 Tr</button>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Kiểu tính lãi</label>
                  <select class="form-input" id="loanInterestModeSelect" onchange="toggleLoanInstallmentRow()">
                    <option value="none">Không lãi</option>
                    <option value="monthly_pct">Lãi % / tháng</option>
                    <option value="installment">Trả góp theo kỳ</option>
                  </select>
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Lãi (%/tháng)</label>
                  <input type="number" step="0.1" min="0" class="form-input" id="loanRateInput" value="0" />
                </div>
                <div class="form-group" id="loanInstallmentCol" style="margin-bottom:0;opacity:0.55">
                  <label class="form-label">Số kỳ</label>
                  <input type="number" min="1" max="60" class="form-input" id="loanInstallmentsInput" value="1" />
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ngày phát sinh</label>
                  <input type="date" class="form-input" id="loanStartDateInput" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Hạn trả dự kiến</label>
                  <input type="date" class="form-input" id="loanDueDateInput" />
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ví thực hiện</label>
                  <select class="form-input" id="loanWalletSelect"></select>
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Đồng bộ Sổ GD</label>
                  <select class="form-input" id="loanSyncTxSelect">
                    <option value="1">Có (Tự ghi Thu/Chi ví)</option>
                    <option value="0">Chỉ ghi sổ nợ riêng</option>
                  </select>
                </div>
              </div>

              <div class="form-group" style="margin-bottom:12px">
                <label class="form-label">Ghi chú / Tài sản đảm bảo</label>
                <input type="text" class="form-input" id="loanNoteInput" placeholder="Vd: Vay xoay vốn, hẹn cuối tháng trả..." />
              </div>

              <div class="swipe-container compact" id="swipeLoanFormConfirm" data-no-sheet-drag="true">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt sang phải để lưu khoản</div>
                <div class="swipe-thumb"><i data-lucide="arrow-right" style="width:18px;height:18px"></i></div>
              </div>
            </div>
          </div>
        </div>

        <!-- MODAL: THU NỢ / TRẢ BỚT MỘT PHẦN -->
        <div class="modal-overlay" id="loanRepayModal">
          <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 85vh">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header">
              <div class="sheet-title" id="loanRepayTitle">Thu hồi / Trả nợ từng phần</div>
              <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('loanRepayModal')">
                <i data-lucide="x" style="width:18px;height:18px"></i>
              </button>
            </div>
            <div class="sheet-body" style="padding-bottom: 20px">
              <input type="hidden" id="loanRepayTargetId" />
              <div class="surface-inset-box" id="loanRepaySummaryBox" style="margin-bottom:10px;font-size:0.78rem"></div>

              <div class="form-group">
                <label class="form-label">Số tiền đợt này (VNĐ)</label>
                <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="loanRepayAmountInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ngày thu / trả</label>
                  <input type="date" class="form-input" id="loanRepayDateInput" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ví nhận / chi</label>
                  <select class="form-input" id="loanRepayWalletSelect"></select>
                </div>
              </div>

              <div class="form-group" style="margin-bottom:12px">
                <label class="form-label">Ghi chú đợt trả</label>
                <input type="text" class="form-input" id="loanRepayNoteInput" placeholder="Vd: Trả đợt 1 qua chuyển khoản..." />
              </div>

              <div class="swipe-container compact" id="swipeLoanRepayConfirm" data-no-sheet-drag="true">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt sang phải để xác nhận thu/trả</div>
                <div class="swipe-thumb"><i data-lucide="check" style="width:18px;height:18px"></i></div>
              </div>
            </div>
          </div>
        </div>
`;