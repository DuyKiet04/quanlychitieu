/* ==========================================================================
   FINMASTER SPA VIEW: FINANCIAL CALENDAR & WORK SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["calendar-work"] = () => `        <!-- ======================================================================
           TAB: LỊCH TÀI CHÍNH (FINANCIAL CALENDAR)
           ====================================================================== -->
        <section class="screen-view" id="screen-calendar">
          <div class="subpage-bar">
            <button
              type="button"
              class="subpage-back-btn"
              onclick="switchActiveScreen('overview')"
              title="Quay lại"
            >
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Quay lại</span>
            </button>
            <div class="subpage-title">
              <i data-lucide="calendar" style="width: 15px; height: 15px; color: var(--primary)"></i>
              <span>Lịch chi tiêu</span>
            </div>
            <div class="cal-top-actions">
              <button
                type="button"
                id="calExportIcsBtn"
                class="cal-icon-pill-btn"
                title="Xuất lịch nhắc Trả góp, Nợ & Định kỳ (.ics)"
                aria-label="Xuất lịch .ics"
              >
                <i data-lucide="calendar-plus" style="width: 13px; height: 13px"></i>
                <span>.ics</span>
              </button>
              <button
                type="button"
                id="calJumpTodayBtn"
                class="cal-today-pill-btn"
                title="Về hôm nay"
              >
                <i data-lucide="crosshair" style="width: 12px; height: 12px"></i>
                <span>Hôm nay</span>
              </button>
            </div>
          </div>

          <!-- 2. Thẻ dòng tiền tài chính theo Tháng (Monthly Hero Summary V2) -->
          <div class="calendar-month-hero-card">
            <div class="cal-month-nav-row">
              <button
                type="button"
                class="cal-month-nav-btn"
                id="calPrevMonthBtn"
                title="Tháng trước"
                aria-label="Tháng trước"
              >
                <i data-lucide="chevron-left" style="width: 18px; height: 18px"></i>
              </button>
              <div class="cal-month-picker-wrap">
                <button type="button" class="cal-month-picker-btn" id="calCurrentMonthTitleBtn" title="Chọn nhanh Tháng / Năm">
                  <span class="cal-month-title" id="calCurrentMonthTitle">Tháng ...</span>
                  <i data-lucide="chevron-down" style="width: 14px; height: 14px"></i>
                </button>
                <div class="cal-month-sub-row">
                  <span class="cal-month-sub" id="calCurrentMonthTxCount">0 giao dịch</span>
                  <span class="cal-month-pace-badge hidden" id="calMonthPaceBadge"></span>
                </div>
              </div>
              <button
                type="button"
                class="cal-month-nav-btn"
                id="calNextMonthBtn"
                title="Tháng sau"
                aria-label="Tháng sau"
              >
                <i data-lucide="chevron-right" style="width: 18px; height: 18px"></i>
              </button>
            </div>

            <!-- 3 Cột thống kê dòng tiền tháng -->
            <div class="cal-month-metrics-grid">
              <div class="cal-metric-box">
                <span class="cal-metric-label">Tổng thu</span>
                <span class="cal-metric-val income-text" id="calMonthIncomeText"
                  >+0 ₫</span
                >
              </div>
              <div class="cal-metric-divider"></div>
              <div class="cal-metric-box">
                <span class="cal-metric-label">Tổng chi</span>
                <span class="cal-metric-val expense-text" id="calMonthExpenseText"
                  >-0 ₫</span
                >
              </div>
              <div class="cal-metric-divider"></div>
              <div class="cal-metric-box">
                <span class="cal-metric-label">Ròng tháng</span>
                <span class="cal-metric-val" id="calMonthNetText">0 ₫</span>
              </div>
            </div>

            <!-- Daily Safe-to-Spend, No-Spend Streak & EOM Projection -->
            <div class="cal-budget-velocity-box" id="calBudgetVelocityBox"></div>
          </div>

          <!-- Month / Year Quick Picker Popover (Placed below Hero for clean solid card surface) -->
          <div class="cal-month-year-popover hidden" id="calMonthYearPopover" role="dialog" aria-label="Chọn nhanh tháng năm">
            <div class="cmyp-year-row">
              <button type="button" class="cmyp-yr-btn" id="calPickerPrevYearBtn" aria-label="Năm trước">◀</button>
              <strong id="calPickerYearLabel">2026</strong>
              <button type="button" class="cmyp-yr-btn" id="calPickerNextYearBtn" aria-label="Năm sau">▶</button>
            </div>
            <div class="cmyp-months-grid" id="calPickerMonthsGrid"></div>
          </div>

          <!-- 3. Bảng Lưới Lịch V2 (Month / Week / Agenda + Filter Bar) -->
          <div class="calendar-card">
            <div class="cal-toolbar-row">
              <div class="cal-view-switcher" id="calViewModeBar" role="tablist" aria-label="Chế độ xem lịch">
                <button type="button" class="cal-view-btn active" data-cal-view="month">Tháng</button>
                <button type="button" class="cal-view-btn" data-cal-view="week">Tuần</button>
                <button type="button" class="cal-view-btn" data-cal-view="agenda">Sắp tới</button>
              </div>
              <button type="button" class="cal-lunar-toggle-btn active" id="calToggleLunarBtn" title="Bật / tắt Âm lịch trên ô lịch">
                <span>🌙 Âm</span>
              </button>
            </div>

            <div class="cal-filter-chips-strip" id="calTypeFilterBar">
              <button type="button" class="cal-filter-pill active" data-cal-filter="all">Tất cả</button>
              <button type="button" class="cal-filter-pill" data-cal-filter="expense">Chi tiêu</button>
              <button type="button" class="cal-filter-pill" data-cal-filter="income">Thu nhập</button>
              <button type="button" class="cal-filter-pill" data-cal-filter="obligations">Nghĩa vụ</button>
              <button type="button" class="cal-filter-pill" data-cal-filter="journal">Nhật ký</button>
            </div>

            <div id="calGridWrap">
              <div class="calendar-weekdays">
                <div>T2</div>
                <div>T3</div>
                <div>T4</div>
                <div>T5</div>
                <div>T6</div>
                <div class="weekend">T7</div>
                <div class="weekend">CN</div>
              </div>

              <div class="calendar-days-grid" id="financialCalendarGrid"></div>

              <!-- Chú thích ký hiệu lịch -->
              <div class="cal-grid-legend">
                <span class="cal-legend-item">
                  <span class="cal-legend-dot income"></span> Thu
                </span>
                <span class="cal-legend-item">
                  <span class="cal-legend-dot expense"></span> Chi
                </span>
                <span class="cal-legend-item">
                  <span class="cal-legend-badge-sample"></span> Chi nhiều
                </span>
                <span class="cal-legend-item">
                  <span class="cal-legend-dot recurring"></span> Nghĩa vụ
                </span>
                <span class="cal-legend-item">
                  <span class="cal-legend-ring-sample"></span> Hôm nay
                </span>
              </div>
            </div>

            <div id="calAgendaWrap" class="cal-agenda-wrap hidden">
              <div id="calAgendaListContainer"></div>
            </div>
          </div>

          <!-- Weekday Spending Rhythm Insights -->
          <div class="cal-weekday-insights-card" id="calWeekdayInsightsCard"></div>

          <!-- Multi-Day Range Drag Compare Banner -->
          <div id="calRangeCompareBanner" class="cal-range-compare-banner" style="display: none"></div>

          <!-- 4. Khối Soi Chi Tiết Ngày Được Chọn V2 (Selected Day Inspector) -->
          <div class="cal-selected-day-card" id="calSelectedDayBox">
            <div class="cal-day-header">
              <div class="cal-day-header-left">
                <div class="cal-day-date-title" id="calSelectedDayTitle">
                  Chi tiết ngày...
                </div>
                <div class="cal-day-date-sub" id="calSelectedDaySub">
                  0 giao dịch
                </div>
              </div>
              <div class="cal-day-header-actions">
                <button
                  type="button"
                  class="cal-day-journal-btn"
                  id="calAddJournalBtn"
                  title="Viết nhật ký cho ngày này"
                >
                  <i data-lucide="book-open" style="width: 13px; height: 13px"></i>
                  <span>Nhật ký</span>
                </button>
                <button
                  type="button"
                  class="cal-add-tx-btn"
                  id="calAddTxBtn"
                  title="Ghi chép cho ngày này"
                >
                  <i data-lucide="plus" style="width: 14px; height: 14px"></i>
                  <span>Ghi chép</span>
                </button>
              </div>
            </div>

            <!-- 3 Cột thống kê ngày -->
            <div class="cal-day-metrics-strip">
              <div class="cal-day-metric">
                <span class="lbl">Thu:</span>
                <span class="val income-text" id="calDayIncomeText">+0 ₫</span>
              </div>
              <div class="cal-day-metric">
                <span class="lbl">Chi:</span>
                <span class="val expense-text" id="calDayExpenseText">-0 ₫</span>
              </div>
              <div class="cal-day-metric">
                <span class="lbl">Ròng:</span>
                <span class="val" id="calDayNetText">0 ₫</span>
              </div>
            </div>
            <div class="cal-day-cat-summary" id="calDayCatSummary" style="display:none;"></div>

            <!-- Danh sách nghĩa vụ, nhật ký & giao dịch trong ngày -->
            <div class="cal-day-tx-list" id="calDayTxList"></div>
          </div>
        </section>

        <!-- ======================================================================
           MODULE: CÔNG VIỆC & CHI TIÊU ĐI LÀM (#screen-work)
           ====================================================================== -->
        <section class="screen-view" id="screen-work">
          <!-- 1. Unified Subpage Bar with Month Stepper -->
          <div class="subpage-bar work-header-nav">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Quay lại Tổng quan">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Tổng quan</span>
            </button>

            <div class="work-month-stepper">
              <button class="work-month-nav-btn" onclick="changeWorkMonth(-1)" title="Tháng trước">
                <i data-lucide="chevron-left" style="width: 14px; height: 14px"></i>
              </button>
              <span class="work-month-label" id="workCurrentMonthLabel">Tháng 11, 2026</span>
              <button class="work-month-nav-btn" onclick="changeWorkMonth(1)" title="Tháng sau">
                <i data-lucide="chevron-right" style="width: 14px; height: 14px"></i>
              </button>
            </div>
          </div>

          <!-- 2. Compact Theme-Synced Work Flow Card -->
          <div class="work-flow-card theme-hero-sync">
            <div class="work-flow-top">
              <span class="work-flow-tag">Tài chính đi làm</span>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                <span class="work-flow-pct" id="workMarginBadge">Biên ròng --</span>
                <span class="work-flow-pct" id="workBurnRateBadge">Đã tiêu 0%</span>
              </div>
            </div>
            <div class="work-metrics-trio">
              <div class="work-metric-item">
                <span class="lbl">Lương nhận</span>
                <span class="val" id="workSalaryReceived" style="color: #ecfdf5">+0 ₫</span>
              </div>
              <div class="work-metric-div"></div>
              <div class="work-metric-item">
                <span class="lbl">Tiêu đi làm</span>
                <span class="val" id="workTotalExpense" style="color: #ffe4e6">-0 ₫</span>
              </div>
              <div class="work-metric-div"></div>
              <div class="work-metric-item">
                <span class="lbl">Lãi ròng Đi làm</span>
                <span class="val" id="workNetBalance" style="color: #ffffff">0 ₫</span>
              </div>
            </div>
            <div class="work-burn-bar-bg">
              <div class="work-burn-bar-fill" id="workBurnRateBar" style="width: 0%"></div>
            </div>
          </div>

          <!-- 3. Top Expense Highlight Card ("Chi tiêu nhiều nhất cho đi làm") -->
          <div class="work-top-expense-card" id="workTopExpenseCard">
            <div class="work-card-hdr">
              <span class="work-card-title">
                <i data-lucide="flame" style="width: 14px; height: 14px; color: #f97316"></i>
                Chi nhiều nhất
              </span>
              <span class="work-daily-avg-pill" id="workDailyExpenseAvg">TB: 0 ₫/ngày</span>
            </div>
            <div id="workTopExpenseContent">
              <!-- Dynamically populated: Icon, Name, Amount, Share %, Daily Avg -->
            </div>
          </div>

          <!-- 4. Category Breakdown (Stacked bar + List) -->
          <div class="editorial-card" style="margin-bottom: 12px; padding: 12px 14px">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px">
              <span style="font-size: 0.76rem; font-weight: 800; color: var(--text-primary)">
                Phân bổ chi phí đi làm
              </span>
              <span style="font-size: 0.68rem; font-weight: 700; color: var(--text-secondary)" id="workExpenseCatCount">
                0 khoản
              </span>
            </div>
            <div class="work-category-stacked-bar" id="workCatStackedBar" style="margin-bottom: 10px"></div>
            <div id="workExpenseBreakdownList" style="display: flex; flex-direction: column; gap: 7px"></div>
          </div>

          <!-- 5. Compact Mini Calendar (Chi tiêu theo ngày) -->
          <div class="editorial-card" style="margin-bottom: 12px; padding: 12px 14px">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px">
              <span style="font-size: 0.76rem; font-weight: 800; color: var(--text-primary); display: flex; align-items: center; gap: 5px;">
                <i data-lucide="calendar" style="width: 14px; height: 14px; color: var(--work)"></i>
                Lịch chi tiêu tháng
              </span>
              <span style="font-size: 0.66rem; color: var(--text-secondary)" id="workActiveDaysCount">
                0 ngày có chi tiêu
              </span>
            </div>

            <!-- Calendar Weekday Headers -->
            <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; text-align: center; margin-bottom: 4px;">
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">T2</div>
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">T3</div>
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">T4</div>
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">T5</div>
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">T6</div>
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">T7</div>
              <div style="font-size: 0.64rem; font-weight: 700; color: var(--text-secondary)">CN</div>
            </div>

            <!-- Calendar Days Grid -->
            <div id="workCalendarGrid" style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px;"></div>
          </div>

          <!-- 6. Work Transactions List with Date Filter Badge -->
          <div class="editorial-card" style="padding: 12px 14px; margin-bottom: 24px">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px">
              <span style="font-size: 0.76rem; font-weight: 800; color: var(--text-primary)" id="workTxListHeading">
                Danh sách chi tiêu đi làm
              </span>
              <button id="workClearFilterBtn" onclick="clearWorkDayFilter()" class="btn-cta-secondary btn-cta-sm" style="display: none; height: 24px; padding: 0 9px; font-size: 0.66rem; color: var(--primary);">
                Xem cả tháng
              </button>
            </div>
            <div id="workTransactionsList" style="display: flex; flex-direction: column; gap: 8px"></div>
          </div>
        </section>

`;
