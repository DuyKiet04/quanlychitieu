/* ==========================================================================
   FINMASTER SPA VIEW: TRANSACTIONS LEDGER SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["transactions"] = () => `        <!-- ======================================================================
           TAB: SỔ GIAO DỊCH CHUYÊN BIỆT (TIMELINE & SWIPE ACTIONS)
           ====================================================================== -->
        <section class="screen-view" id="screen-transactions">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Trang chủ">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Sổ giao dịch</div>
            <button type="button" class="subpage-action-btn" onclick="openTransactionWizard?.()" title="Thêm giao dịch">
              <i data-lucide="plus" style="width: 14px; height: 14px"></i>
            </button>
          </div>
          <!-- Search & Control Toolbar -->
          <div style="display: flex; gap: 8px; margin-bottom: 6px">
            <div class="tx-search-box">
              <i
                data-lucide="search"
                style="width: 15px; height: 15px; color: var(--text-secondary)"
              ></i>
              <input
                type="text"
                id="txSearchInput"
                placeholder="Tìm kiếm..."
                style="
                  border: none;
                  background: transparent;
                  outline: none;
                  width: 100%;
                  font-size: 0.82rem;
                  font-weight: 600;
                "
              />
            </div>
            <button
              class="btn-icon-subtle"
              id="txOpenMapBtn"
              onclick="switchActiveScreen('map')"
              title="Xem trên bản đồ"
            >
              <i
                data-lucide="map-pin"
                style="width: 15px; height: 15px; color: var(--mint)"
              ></i>
            </button>
            <button
              class="btn-icon-subtle"
              id="txBulkModeBtn"
              onclick="toggleTxBulkMode()"
              title="Chọn nhiều giao dịch (Sửa / Xóa hàng loạt)"
            >
              <i
                data-lucide="check-square"
                style="width: 15px; height: 15px; color: var(--primary)"
              ></i>
            </button>
            <button
              class="btn-icon-subtle"
              id="txOpenBankImportBtn"
              onclick="openBankImportModal()"
              title="Nhập SMS Ngân hàng / CSV"
            >
              <i
                data-lucide="file-down"
                style="width: 15px; height: 15px; color: var(--primary)"
              ></i>
            </button>
            <button
              class="btn-icon-subtle"
              id="txOpenFilterBtn"
              onclick="openTxFilterModal()"
              title="Bộ lọc & Sắp xếp"
              style="position: relative"
            >
              <i
                data-lucide="sliders-horizontal"
                style="width: 15px; height: 15px; color: var(--primary)"
              ></i>
              <span
                id="txActiveFilterBadge"
                class="filter-count-badge"
                style="display: none"
                >0</span
              >
            </button>
          </div>

          <!-- Quick Filter Scrolling Chips -->
          <div class="tx-quick-filter-scroll" id="txQuickFilterChipsBar">
            <button
              type="button"
              class="tx-quick-chip active"
              data-qfilter="all"
              onclick="setTxQuickChipFilter('all')"
            >
              Tất cả
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="expense"
              onclick="setTxQuickChipFilter('expense')"
            >
              Chi tiêu
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="income"
              onclick="setTxQuickChipFilter('income')"
            >
              Thu nhập
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="work"
              onclick="setTxQuickChipFilter('work')"
            >
              Đi làm
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="debt"
              onclick="setTxQuickChipFilter('debt')"
            >
              Cho mượn
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="range"
              data-qmax="100000"
              onclick="setTxQuickChipFilter('range', 0, 100000)"
            >
              &lt; 100k
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="range"
              data-qmin="100000"
              data-qmax="500000"
              onclick="setTxQuickChipFilter('range', 100000, 500000)"
            >
              100k - 500k
            </button>
            <button
              type="button"
              class="tx-quick-chip"
              data-qfilter="range"
              data-qmin="500000"
              onclick="setTxQuickChipFilter('range', 500000, null)"
            >
              &gt; 500k
            </button>
          </div>

          <!-- Active Filter Indicator Tags Bar -->
          <div
            id="txActiveFilterTagsBar"
            class="active-filter-bar"
            style="display: none"
          ></div>

          <!-- Filtered Summary KPI Strip -->
          <div id="txFilteredSummaryStrip" class="tx-summary-strip" style="display: none">
            <div class="tx-summary-cell">
              <div class="tx-summary-lbl">Thu</div>
              <div class="tx-summary-val privacy-sensitive" id="txSummaryIn" style="color: var(--income)">0 ₫</div>
            </div>
            <div class="tx-summary-cell">
              <div class="tx-summary-lbl">Chi</div>
              <div class="tx-summary-val privacy-sensitive" id="txSummaryOut" style="color: var(--expense)">0 ₫</div>
            </div>
            <div class="tx-summary-cell">
              <div class="tx-summary-lbl">Ròng (<span id="txSummaryCount">0</span>)</div>
              <div class="tx-summary-val privacy-sensitive" id="txSummaryNet">0 ₫</div>
            </div>
          </div>

          <!-- Active Open IOU / Cho mượn Tracker Banner -->
          <div id="txDebtSummaryBanner" class="tx-debt-summary-banner" style="display: none"></div>

          <!-- Bulk Multi-Select Actions Bar -->
          <div id="txBulkToolbar" class="tx-bulk-toolbar" style="display: none">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px">
              <div style="display: flex; align-items: center; gap: 8px">
                <span id="txBulkCountText" style="font-size: 0.78rem; font-weight: 800; color: var(--primary)">Đã chọn 0 GD</span>
                <button type="button" class="tx-bulk-pill-btn" onclick="selectAllVisibleTxs()">Chọn tất cả</button>
              </div>
              <button type="button" class="tx-bulk-pill-btn" onclick="toggleTxBulkMode(false)">Xong</button>
            </div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center">
              <select id="txBulkWalletSelect" class="form-input" style="flex: 1; min-width: 100px; height: 32px; font-size: 0.7rem; padding: 0 8px"></select>
              <button type="button" class="tx-bulk-pill-btn" onclick="bulkMoveWalletSelectedTxs()">Đổi ví</button>
              <select id="txBulkCategorySelect" class="form-input" style="flex: 1; min-width: 105px; height: 32px; font-size: 0.7rem; padding: 0 8px"></select>
              <button type="button" class="tx-bulk-pill-btn" onclick="bulkMoveCategorySelectedTxs()">Đổi DM</button>
              <button type="button" class="tx-bulk-pill-btn" onclick="bulkToggleWorkSelectedTxs()">💼 Đi làm</button>
              <button type="button" class="tx-bulk-pill-btn danger" onclick="bulkDeleteSelectedTxs()">🗑️ Xóa</button>
            </div>
          </div>

          <!-- Timeline Transactions List Container (Swipeable Cards + Sticky Date + Scrubber Rail) -->
          <div class="tx-timeline-stage">
            <div id="transactionsTimelineContainer"></div>
            <div id="txMonthScrubberRail" class="tx-month-scrubber" aria-hidden="true"></div>
            <div id="txScrubberBubble" class="tx-scrubber-bubble"></div>
          </div>
        </section>

`;
