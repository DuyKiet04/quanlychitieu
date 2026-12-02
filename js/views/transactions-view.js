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

          <!-- Timeline Transactions List Container (Swipeable Cards) -->
          <div id="transactionsTimelineContainer"></div>
        </section>

`;
