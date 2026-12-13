/* ==========================================================================
   FINMASTER SPA VIEW: OVERVIEW DASHBOARD SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["dashboard"] = () => `        <!-- ======================================================================
           TAB 1: TỔNG QUAN (MODERN REFERENCE EDITORIAL LAYOUT)
           ====================================================================== -->
        <section class="screen-view active" id="screen-overview">
          <div id="overviewReorderBar" class="overview-reorder-bar" style="display: none"></div>
          <div id="overviewBentoDeck" class="overview-bento-deck">
          <!-- 1. Asymmetric 2-Column Top Bento (Left: Budget Folder, Right: Balance & Quick Actions) -->
          <div class="modern-top-bento" data-bento-key="bento-top">
            <div class="overview-pet-perch" id="overviewPetPerch" role="button" tabindex="0" aria-label="Linh thú ngồi mép Thẻ Số dư" title="Chạm để trò chuyện với linh thú"></div>
            <!-- Left Folder Tile: Hạn mức ngân sách -->
            <div class="bento-budget-folder" id="overviewBudgetBanner" onclick="switchActiveScreen('budgets')">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:5px;">
                  <span style="font-size:0.72rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:4px;">
                    <i data-lucide="target" style="width:13px;height:13px;color:var(--primary)"></i>
                    Ngân sách
                  </span>
                  <span class="tx-badge" id="budgetStatusBadge" style="background:var(--income-bg);color:var(--income);font-size:0.56rem;padding:1.5px 6px;">An toàn</span>
                </div>
                <div class="privacy-sensitive" id="budgetRemainingAmount" style="font-size:0.96rem;font-weight:900;color:var(--primary);letter-spacing:-0.02em;">0 ₫</div>
                <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px;">
                  <span id="budgetProgressSubtext" style="font-size:0.58rem;color:var(--text-secondary);line-height:1.2;">Còn lại</span>
                  <span id="budgetSafeDailyPill" class="safe-spend-pill" style="display:none;font-size:0.54rem;padding:1px 5px;"></span>
                  <span id="budgetRunwayForecastBadge" class="safe-spend-pill" style="display:none;font-size:0.54rem;padding:1px 5px;"></span>
                </div>
              </div>
              <div style="margin-top:8px;">
                <div class="budget-track" style="margin:0 0 4px;height:5px;">
                  <div class="budget-bar" id="overviewProgressBar" style="width:0%"></div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.56rem;font-weight:700;color:var(--text-muted);">
                  <span id="budgetPercentLabel">0%</span>
                  <span id="budgetDaysLeftLabel">...ng</span>
                </div>
              </div>
            </div>

            <!-- Right White Elevated Hero: Tổng số dư + 4 Phím nhanh -->
            <div class="bento-balance-hero">
              <div>
                <div class="bento-balance-top">
                  <span style="font-size:0.68rem;font-weight:700;color:var(--text-secondary);display:flex;align-items:center;gap:4px;">
                    Số dư
                    <button
                      type="button"
                      id="toggleBalanceVisibilityBtn"
                      style="background:transparent;border:none;color:var(--text-muted);padding:2px;cursor:pointer;display:inline-flex;align-items:center;"
                      title="Ẩn/Hiện số dư"
                    >
                      <i data-lucide="eye" id="eyeIcon" style="width:13px;height:13px"></i>
                    </button>
                  </span>
                  <button type="button" class="bento-history-chip" onclick="switchActiveScreen('transactions')" title="Sổ giao dịch">
                    <span>Sổ GD</span>
                    <i data-lucide="arrow-up-right" style="width:11px;height:11px"></i>
                  </button>
                </div>
                <div class="bento-balance-num privacy-sensitive" id="overviewBalance">
                  <span class="num">0</span>
                  <span class="currency" style="font-size:0.8em;font-weight:700;color:var(--mint)">₫</span>
                </div>
                <div id="overviewSpendableSub" class="bento-spendable-sub privacy-sensitive" style="display:none;"></div>
              </div>
              <div class="bento-balance-actions hero-quick-actions">
                <button class="bento-mini-action" id="heroTransferBtn" title="Chuyển ví">
                  <i data-lucide="arrow-left-right" style="width:13px;height:13px;color:var(--primary)"></i>
                  <span>Chuyển</span>
                </button>
                <button class="bento-mini-action" id="heroBudgetBtn" title="Hạn mức">
                  <i data-lucide="sliders-horizontal" style="width:13px;height:13px;color:var(--primary)"></i>
                  <span>Hạn mức</span>
                </button>
                <button class="bento-mini-action" id="heroCalendarBtn" title="Lịch">
                  <i data-lucide="calendar" style="width:13px;height:13px;color:var(--primary)"></i>
                  <span>Lịch</span>
                </button>
                <button class="bento-mini-action" id="heroSavingsBtn" onclick="switchActiveScreen('savings')" title="Tiết kiệm">
                  <i data-lucide="piggy-bank" style="width:13px;height:13px;color:var(--income)"></i>
                  <span>Tiết kiệm</span>
                </button>
              </div>
            </div>
          </div>

          <!-- 2. Signature Dark Theme Accent Insight & Flow Card (matching middle dark card in reference) -->
          <div class="dark-chart-hero" data-bento-key="bento-chart">
            <div class="dark-hero-topbar">
              <div class="insights-switcher has-glider" id="overviewInsightsSwitcher">
                <button class="insights-tab-btn active" id="overviewTabCashflowBtn" data-view="cashflow">
                  <i data-lucide="line-chart" style="width:11px;height:11px"></i>
                  Dòng tiền
                </button>
                <button class="insights-tab-btn" id="overviewTabCategoryBtn" data-view="category">
                  <i data-lucide="pie-chart" style="width:11px;height:11px"></i>
                  Cơ cấu
                </button>
              </div>

              <button
                type="button"
                class="dark-hero-period-pill"
                id="openOverviewDateFilterBtn"
                onclick="openOverviewDateFilterModal()"
                title="Chọn thời gian"
              >
                <i data-lucide="calendar" style="width:11px;height:11px"></i>
                <span id="overviewPeriodBtnLabel">30N</span>
                <span id="overviewPeriodBadgeRange" style="opacity:0.78;font-weight:600;font-size:0.6rem;"></span>
                <i data-lucide="chevron-down" style="width:11px;height:11px;opacity:0.75"></i>
              </button>
            </div>

            <!-- View 1: Dòng tiền thực tế -->
            <div class="insights-pane active" id="overviewCashflowPane">
              <div style="height: 136px; position: relative;">
                <canvas id="overviewCashflowChart"></canvas>
              </div>
            </div>

            <!-- View 2: Cơ cấu chi tiêu -->
            <div class="insights-pane" id="overviewCategoryPane">
              <div style="display:flex;align-items:center;gap:12px;padding:4px 0;">
                <div style="width:112px;height:112px;position:relative;flex-shrink:0;">
                  <canvas id="overviewCategoryChart"></canvas>
                </div>
                <div id="overviewCategoryLegend" style="flex:1;display:flex;flex-direction:column;gap:5px;max-height:122px;overflow-y:auto;"></div>
              </div>
            </div>

            <!-- Inline Income / Expense / Net / Work KPI Strip -->
            <div class="dark-hero-stats-grid">
              <div class="dark-hero-stat">
                <div class="dark-hero-stat-lbl"><i data-lucide="arrow-down-left" style="width:9px;height:9px;color:#ecfdf5"></i>Thu</div>
                <div class="dark-hero-stat-val privacy-sensitive" id="overviewTotalIncome" style="color:#ecfdf5">+0 ₫</div>
              </div>
              <div class="dark-hero-stat">
                <div class="dark-hero-stat-lbl"><i data-lucide="arrow-up-right" style="width:9px;height:9px;color:#ffe4e6"></i>Chi</div>
                <div class="dark-hero-stat-val privacy-sensitive" id="overviewTotalExpense" style="color:#ffe4e6">-0 ₫</div>
              </div>
              <div class="dark-hero-stat">
                <div class="dark-hero-stat-lbl"><i data-lucide="activity" style="width:9px;height:9px;color:#ecfdf5"></i>Ròng</div>
                <div class="dark-hero-stat-val privacy-sensitive" id="overviewNetIncome" style="color:#ffffff">+0 ₫</div>
              </div>
              <div class="dark-hero-stat">
                <div class="dark-hero-stat-lbl"><i data-lucide="briefcase" style="width:9px;height:9px;color:#eff6ff"></i>Đi làm</div>
                <div class="dark-hero-stat-val privacy-sensitive" id="overviewWorkExpense" style="color:#eff6ff">0 ₫</div>
              </div>
            </div>
          </div>

          <!-- 3. Slim Natural Language Quick Add Bar (Syncs seamlessly with Corner Chatbot) -->
          <div class="smart-quick-add-card smart-chatbot-card" data-bento-key="bento-smart">
            <div class="smart-quick-add-header">
              <div class="smart-quick-add-title">
                <span class="smart-chat-hdr-pet" id="smartChatHeaderPetAvatar" onclick="toggleSmartChatbotPopover()" title="Mở Chatbot góc dưới phải">
                  <i data-lucide="sparkles" style="width: 13px; height: 13px; color: var(--mint)"></i>
                </span>
                <span>Ghi nhanh</span>
                <span class="smart-ai-pill" id="smartChatModePill">Offline &lt;5ms</span>
              </div>
              <div style="display:flex;align-items:center;gap:5px;">
                <button type="button" class="smart-batch-toggle-btn" id="smartChatExpandBtn" onclick="toggleSmartChatbotPopover()" title="Mở trợ lý Chatbot góc dưới phải">💬 Chat</button>
                <button type="button" class="smart-batch-toggle-btn" id="smartBatchModeBtn" onclick="toggleSmartBatchMode()" title="Nhập nhiều dòng cùng lúc">Nhiều dòng</button>
              </div>
            </div>
            <form id="smartQuickAddForm" onsubmit="handleSmartQuickAddSubmit(event)" class="smart-quick-add-form">
              <div class="smart-input-wrapper">
                <i data-lucide="zap" class="smart-input-icon"></i>
                <input
                  type="text"
                  id="smartQuickAddInput"
                  placeholder="Nhập nhanh: Cafe 35k, Đổ xăng 50k..."
                  autocomplete="off"
                />
                <button
                  type="button"
                  class="smart-voice-btn"
                  id="smartVoiceInputBtn"
                  onclick="startVoiceInputForTarget('smartQuickAddInput', { mode: 'smart' })"
                  title="Nhập bằng giọng nói (Tiếng Việt)"
                >
                  <i data-lucide="mic" style="width: 14px; height: 14px"></i>
                </button>
                <button type="submit" class="smart-quick-submit-btn" id="smartQuickAddSubmitBtn" title="Ghi ngay">
                  <i data-lucide="corner-down-left" style="width: 13px; height: 13px"></i>
                  <span>Ghi</span>
                </button>
              </div>
              <textarea id="smartBatchTextarea" class="smart-batch-textarea" style="display:none" rows="3" placeholder="Mỗi dòng 1 khoản (hoặc cách bằng ;)&#10;Sáng cà phê 35k&#10;Đổ xăng 60k đi làm&#10;Nam vay 500k"></textarea>
              <div id="smartLivePreview" class="smart-live-preview hidden"></div>
            </form>
            <div class="smart-quick-chips" id="overviewSmartQuickChips">
              <button type="button" class="quick-preset-chip" onclick="applyQuickPreset('Cà phê 35k')">☕ 35k</button>
              <button type="button" class="quick-preset-chip" onclick="applyQuickPreset('Ăn trưa 45k')">🍜 45k</button>
              <button type="button" class="quick-preset-chip" onclick="applyQuickPreset('Đổ xăng 50k')">⛽ 50k</button>
              <button type="button" class="quick-preset-chip" onclick="applyQuickPreset('Siêu thị 120k')">🛒 120k</button>
            </div>
          </div>

          <!-- Smart Budget Warning Banner & Upcoming Bills -->
          <div id="overviewBudgetAlertBanner" class="budget-alert-banner" style="display: none">
            <div style="display: flex; align-items: center; gap: 8px">
              <div class="alert-icon-box">
                <i data-lucide="alert-triangle" style="width: 14px; height: 14px"></i>
              </div>
              <div>
                <div class="alert-title" id="budgetAlertTitle">Cảnh báo hạn mức</div>
                <div class="alert-desc" id="budgetAlertDesc">Sắp chạm ngưỡng ngân sách</div>
              </div>
            </div>
            <button type="button" class="alert-action-btn" onclick="switchActiveScreen('budgets')">Xem</button>
          </div>
          <div id="overviewUpcomingStrip" class="upcoming-bills-strip" data-bento-key="bento-upcoming" style="display: none"></div>

          <!-- 4. Mid 2-Col Bento: Health + Today Pulse & Radar Map -->
          <div class="mid-bento-row" data-bento-key="bento-mid">
            <!-- Left: Health + Today Compact -->
            <div class="editorial-card health-pulse-combo" id="financialHealthCard">
              <div class="health-pulse-top" style="flex-direction:column;align-items:stretch;gap:7px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                    <div class="health-gauge-box compact" style="width:36px;height:36px;">
                      <svg viewBox="0 0 36 36" class="health-gauge-svg">
                        <path class="gauge-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path id="healthGaugeProgress" class="gauge-bar" stroke-dasharray="0, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      </svg>
                      <div class="health-score-text"><span class="score-num" id="healthScoreValue" style="font-size:0.75rem;">--</span></div>
                    </div>
                    <div style="min-width:0;">
                      <div style="font-size:0.7rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:4px;">
                        <span>Sức khỏe</span>
                      </div>
                      <span class="health-badge" id="healthStatusBadge" style="font-size:0.55rem;padding:1px 5px;">--</span>
                    </div>
                  </div>
                </div>

                <div id="dailyPulseStrip" onclick="switchActiveScreen('transactions')" style="cursor:pointer;padding-top:6px;border-top:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;gap:4px;">
                  <div>
                    <div style="font-size:0.56rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Hôm nay</div>
                    <div id="overviewTodayExpense" class="privacy-sensitive" style="font-size:0.86rem;font-weight:900;color:var(--text-primary);">0 ₫</div>
                  </div>
                  <div style="text-align:right;">
                    <span class="tx-badge" id="overviewTodayStatusBadge" style="font-size:0.55rem;font-weight:800;padding:1px 5px;background:var(--income-bg);color:var(--income);">Tốt</span>
                    <div id="overviewTodayCount" style="font-size:0.55rem;color:var(--text-muted);margin-top:1px;">0 GD</div>
                  </div>
                </div>
              </div>

              <div class="health-pulse-bars" style="grid-template-columns:1fr;gap:4px;margin-top:6px;padding-top:6px;">
                <div class="health-metric-item">
                  <div class="metric-top" style="font-size:0.6rem;">
                    <span class="metric-lbl">Tích lũy</span>
                    <span class="metric-val" id="healthSavingsRate">--</span>
                  </div>
                  <div class="metric-bar-track" style="height:4px;">
                    <div class="metric-bar-fill" id="healthSavingsBar" style="width:0%"></div>
                  </div>
                </div>
                <div style="display:none">
                  <span id="healthBudgetRate"></span>
                  <div id="healthBudgetBar"></div>
                  <span id="healthAdviceText"></span>
                </div>
              </div>
            </div>

            <!-- Right: Radar Map Widget -->
            <div
              class="bento-widget-card mini-map-widget-card"
              id="overviewMapBanner"
              onclick="switchActiveScreen('map')"
              title="Mở bản đồ"
            >
              <div id="overviewMiniMap" class="mini-map-canvas"></div>
              <div class="mini-map-radar-beacon">
                <div class="radar-core-dot"></div>
                <div class="radar-wave wave-1"></div>
                <div class="radar-wave wave-2"></div>
              </div>
              <div class="mini-map-top-glass">
                <span class="mini-map-title">
                  <i data-lucide="map-pin" style="width: 11px; height: 11px; color: var(--mint)"></i>
                  Radar
                </span>
                <span class="mini-map-live-badge">
                  <span class="radar-live-blinker"></span>
                  <span>GPS</span>
                </span>
              </div>
              <div class="mini-map-bottom-glass">
                <div style="min-width: 0">
                  <div class="mini-map-stats-text" id="overviewMapStatsSummary">5 điểm GPS</div>
                </div>
                <div class="mini-map-expand-icon" style="width: 20px; height: 20px">
                  <i data-lucide="maximize-2" style="width: 11px; height: 11px"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- 5. Giao dịch gần đây (Ưu tiên vị trí thuận tiện, không bị che khuất) -->
          <div class="bento-recent-block" data-bento-key="bento-recent">
          <div class="section-header" style="margin-top: 2px">
            <div class="section-title">
              <i
                data-lucide="clock"
                style="width: 14px; height: 14px; color: var(--primary)"
              ></i>
              <span>Gần đây</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" class="overview-reorder-btn" id="overviewLayoutToggleBtn" onclick="toggleOverviewReorderDrawer()" title="Đổi thứ tự thẻ Trang chủ">
                <i data-lucide="arrow-up-down" style="width:12px;height:12px"></i>
                <span>Sắp xếp</span>
              </button>
              <span class="section-link" id="viewAllTxBtn">
                Tất cả
                <i
                  data-lucide="chevron-right"
                  style="width: 13px; height: 13px"
                ></i>
              </span>
            </div>
          </div>
          <div id="overviewRecentList"></div>
          </div>

          <!-- 6. Widget thông minh từ các trang chuyên sâu (tùy chỉnh ẩn/hiện) -->
          <div class="bento-widgets-zone" data-bento-key="bento-widgets" id="overviewSubscreenWidgetsZone"></div>
          </div><!-- /#overviewBentoDeck -->

          <!-- Nút Tùy chỉnh Trang chủ dưới đáy -->
          <div class="overview-footer-customize">
            <button type="button" class="overview-customize-pill-btn" id="openOverviewCustomizeBtn" onclick="openOverviewCustomizeModal()">
              <i data-lucide="sliders-horizontal" style="width:15px;height:15px"></i>
              <span>Tùy chỉnh Trang chủ</span>
              <span class="overview-customize-count" id="overviewCustomizeActiveBadge">10/12 đang bật</span>
            </button>
            <div class="overview-customize-hint">Mẹo: Giữ ngón tay im ~3 giây ở bất kỳ trang nào để tùy chỉnh như iPhone</div>
          </div>
        </section>

`;
