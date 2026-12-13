/* ==========================================================================
   FINMASTER SPA VIEW: RECURRING, JOURNAL & SAVINGS GOALS SCREENS
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["recurring-journal-savings"] = () => `        <!-- ======================================================================
           TAB: GIAO DỊCH ĐỊNH KỲ TOÀN MÀN HÌNH (FULL-SCREEN RECURRING HUB)
           ====================================================================== -->
        <section class="screen-view" id="screen-recurring">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('settings')" title="Quay lại Cài đặt">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Cài đặt</span>
            </button>
            <div class="subpage-title">Định kỳ</div>
          </div>

          <!-- 2 Bento Summary Cards -->
          <div
            style="
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 8px;
              margin-bottom: 12px;
            "
          >
            <div
              class="editorial-card"
              style="
                padding: 10px 12px;
                margin: 0;
                border-left: 3px solid var(--income);
              "
            >
              <div
                style="
                  font-size: 0.65rem;
                  font-weight: 700;
                  color: var(--text-secondary);
                  text-transform: uppercase;
                "
              >
                Thu định kỳ / tháng
              </div>
              <div
                id="recurringScreenIncomeTotal"
                style="
                  font-size: 1.15rem;
                  font-weight: 800;
                  color: var(--income);
                  margin: 2px 0;
                "
              >
                +0 ₫
              </div>
              <div
                id="recurringScreenIncomeCount"
                style="
                  font-size: 0.68rem;
                  color: var(--text-secondary);
                  font-weight: 600;
                "
              >
                0 khoản thu
              </div>
            </div>
            <div
              class="editorial-card"
              style="
                padding: 10px 12px;
                margin: 0;
                border-left: 3px solid var(--expense);
              "
            >
              <div
                style="
                  font-size: 0.65rem;
                  font-weight: 700;
                  color: var(--text-secondary);
                  text-transform: uppercase;
                "
              >
                Chi định kỳ / tháng
              </div>
              <div
                id="recurringScreenExpenseTotal"
                style="
                  font-size: 1.15rem;
                  font-weight: 800;
                  color: var(--expense);
                  margin: 2px 0;
                "
              >
                -0 ₫
              </div>
              <div
                id="recurringScreenExpenseCount"
                style="
                  font-size: 0.68rem;
                  color: var(--text-secondary);
                  font-weight: 600;
                "
              >
                0 khoản chi
              </div>
            </div>
          </div>

          <!-- Hidden Subscription Radar Card -->
          <div id="recurringSubRadarBox" class="sub-radar-box" style="display: none"></div>

          <!-- Segmented Tab Filter & Search -->
          <div
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              margin-bottom: 12px;
            "
          >
            <div
              class="pill-tabs"
              id="recurringScreenFilterTabs"
              style="flex: 1; margin: 0"
            >
              <button
                type="button"
                class="pill-tab-btn active"
                data-rfilter="all"
              >
                Tất cả
              </button>
              <button type="button" class="pill-tab-btn" data-rfilter="income">
                Thu nhập
              </button>
              <button type="button" class="pill-tab-btn" data-rfilter="expense">
                Chi tiêu
              </button>
            </div>
            <div style="position: relative; width: 100px; flex-shrink: 0">
              <input
                type="text"
                id="recurringScreenSearchInput"
                class="mini-search-input"
                placeholder="Tìm..."
              />
              <i
                data-lucide="search"
                style="
                  position: absolute;
                  left: 8px;
                  top: 9px;
                  width: 13px;
                  height: 13px;
                  color: var(--text-muted);
                "
              ></i>
            </div>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openRecurringFormModal?.()" style="height:34px;padding:0 10px;border-radius:12px;flex-shrink:0;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Tạo</span>
            </button>
          </div>

          <!-- Recurring Items List Container -->
          <div
            id="recurringScreenListContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 8px;
              margin-bottom: 24px;
            "
          ></div>
        </section>

        <!-- ======================================================================
           TAB: NHẬT KÝ CÁ NHÂN, CẢM XÚC & KỶ NIỆM (#screen-journal)
           ====================================================================== -->
        <section class="screen-view" id="screen-journal">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Quay lại">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Nhật ký</div>
          </div>

          <!-- 01 · HEADER: GREETING, DATE, MOTIVATIONAL QUOTE & LOCK/TRASH/ADD -->
          <div class="hero-balance-card journal-hero-sync" id="journalHeroCard" style="margin-bottom: 10px">
            <div class="journal-hero-top">
              <div style="min-width:0;flex:1;">
                <div class="journal-hero-eyebrow" id="journalGreetingDate">Hôm nay</div>
                <div class="journal-hero-title" id="journalGreetingTitle">Nhật ký của bạn</div>
              </div>
              <div class="journal-hero-actions">
                <button type="button" class="jhdr-icon-btn" id="journalOpenMapHdrBtn" onclick="openJournalLocationInMap()" title="Bản đồ hành trình kỷ niệm">
                  <i data-lucide="map" style="width:14px;height:14px"></i>
                </button>
                <button type="button" class="jhdr-icon-btn" id="journalLockToggleBtn" onclick="toggleJournalPrivacyLock()" title="Khóa / Mở khóa Nhật ký">
                  <i data-lucide="lock" id="journalLockBtnIcon" style="width:14px;height:14px"></i>
                </button>
                <button type="button" class="jhdr-icon-btn" onclick="openTrashBinModal?.()" title="Thùng rác kỷ niệm (30 ngày)">
                  <i data-lucide="trash-2" style="width:14px;height:14px"></i>
                </button>
                <button type="button" class="jhdr-add-btn" onclick="openNewJournalModal(null, { quickAuto: true })" title="Viết nhật ký mới">
                  <i data-lucide="plus" style="width:15px;height:15px"></i>
                  <span>Viết</span>
                </button>
              </div>
            </div>

            <div class="journal-quote-box" id="journalDailyQuoteText">
              "Mỗi trang nhật ký là một cái ôm nhẹ gửi tới chính mình của tương lai."
            </div>

            <div class="journal-hero-badges" style="flex-direction:row;flex-wrap:wrap;justify-content:flex-start;margin-top:8px;">
              <span class="journal-hero-pill" id="journalStreakBadge">🔥 Chuỗi 0 ngày</span>
              <span class="journal-hero-pill" id="journalDominantMoodPill">😄 Chưa có dữ liệu</span>
            </div>

            <div class="journal-hero-metrics">
              <div>
                <div class="jhm-stat-label">Tổng bài viết</div>
                <div class="jhm-stat-val" id="journalTotalEntriesCount">0 bài viết</div>
              </div>
              <div>
                <div class="jhm-stat-label">Tâm trạng TB</div>
                <div class="jhm-stat-val" id="journalAvgRatingScore">★ 5.0 / 5</div>
              </div>
              <div>
                <div class="jhm-stat-label">Ngày vui vẻ</div>
                <div class="jhm-stat-val" id="journalPositiveRatioBadge">100%</div>
              </div>
            </div>
            <div class="journal-hero-meter">
              <div class="journal-hero-meter-fill" id="journalSentimentBarFill" style="width: 100%"></div>
            </div>
          </div>

          <!-- PRIVACY LOCK GATE (Shown when Journal Lock is active & locked) -->
          <div class="journal-lock-gate" id="journalLockGateCard" style="display:none;">
            <div class="jlg-icon"><i data-lucide="shield-lock" style="width:28px;height:28px"></i></div>
            <div class="jlg-title">Nhật ký cá nhân đang được khóa</div>
            <div class="jlg-desc" id="journalLockHintText">Nhập mã PIN hoặc mở khóa sinh trắc học để đọc lại kỷ niệm riêng tư của bạn.</div>
            <div class="jlg-pin-row" id="journalLockPinInputWrap">
              <input type="password" inputmode="numeric" maxlength="6" class="form-input jlg-pin-input" id="journalUnlockPinInput" placeholder="Nhập PIN..." onkeydown="if(event.key==='Enter') submitJournalPinUnlock()" />
              <button type="button" class="btn-cta-primary btn-cta-sm" onclick="submitJournalPinUnlock()">Mở khóa</button>
            </div>
            <button type="button" class="jc-act-btn" id="journalBiometricUnlockBtn" onclick="unlockJournalWithBiometric()" style="margin-top:8px;display:none;">
              <i data-lucide="scan-face" style="width:14px;height:14px"></i>
              <span>Mở bằng Face ID / Vân tay</span>
            </button>
          </div>

          <!-- UNLOCKED CONTENT BODY -->
          <div id="journalUnlockedContent">
            <!-- 4 COMPACT SUBTABS (Kỷ niệm · Bản đồ · Lịch · Thống kê) -->
            <div class="journal-subtabs" id="journalSubtabsBar" role="tablist">
              <button type="button" class="journal-subtab-btn active" data-jtab="timeline" onclick="switchJournalSubtab('timeline')">
                <span>✍️</span><span>Kỷ niệm</span>
              </button>
              <button type="button" class="journal-subtab-btn" data-jtab="map" onclick="switchJournalSubtab('map')">
                <span>🗺️</span><span>Bản đồ</span>
              </button>
              <button type="button" class="journal-subtab-btn" data-jtab="calendar" onclick="switchJournalSubtab('calendar')">
                <span>🗓️</span><span>Lịch</span>
              </button>
              <button type="button" class="journal-subtab-btn" data-jtab="stats" onclick="switchJournalSubtab('stats')">
                <span>📊</span><span>Thống kê</span>
              </button>
            </div>

            <!-- PANE 1: DAILY MOOD + QUICK JOURNAL + ON THIS DAY + MEMORY TIMELINE -->
            <div id="journalPaneTimeline" class="journal-subpane active">
              <!-- 02 · DAILY MOOD TRACKER (1-5 Emoji + Scale + Reason Note) -->
              <div class="journal-checkin-card journal-mood-card" id="journalTodayCheckinCard">
                <div class="jci-top">
                  <div>
                    <div class="jci-title">02 · Tâm trạng hôm nay</div>
                    <div class="jci-sub" id="journalTodaySpendSummary">Chạm biểu tượng để ghi lại cảm xúc hôm nay</div>
                  </div>
                  <button type="button" class="jc-act-btn is-active" onclick="saveQuickDailyMood()" style="height:28px;border-radius:99px;">
                    <span>✓ Lưu nhanh</span>
                  </button>
                </div>
                <div class="jdm-emoji-grid" id="journalDailyMoodPicker">
                  <button type="button" class="jdm-emoji-btn" data-dmood="great" data-score="5" onclick="selectQuickDailyMood('great', 5)"><span>😄</span><span>Tuyệt vời</span></button>
                  <button type="button" class="jdm-emoji-btn active" data-dmood="happy" data-score="4" onclick="selectQuickDailyMood('happy', 4)"><span>🙂</span><span>Vui vẻ</span></button>
                  <button type="button" class="jdm-emoji-btn" data-dmood="neutral" data-score="3" onclick="selectQuickDailyMood('neutral', 3)"><span>😐</span><span>Bình thường</span></button>
                  <button type="button" class="jdm-emoji-btn" data-dmood="sad" data-score="2" onclick="selectQuickDailyMood('sad', 2)"><span>😔</span><span>Buồn</span></button>
                  <button type="button" class="jdm-emoji-btn" data-dmood="tired" data-score="1" onclick="selectQuickDailyMood('tired', 1)"><span>😫</span><span>Mệt mỏi</span></button>
                </div>
                <div class="jdm-scale-row">
                  <span class="jdm-scale-label">Mức năng lượng (1–5):</span>
                  <div class="jdm-scale-pills" id="journalDailyScalePills">
                    <button type="button" class="jdm-scale-btn" data-sc="1" onclick="setQuickDailyScale(1)">1</button>
                    <button type="button" class="jdm-scale-btn" data-sc="2" onclick="setQuickDailyScale(2)">2</button>
                    <button type="button" class="jdm-scale-btn" data-sc="3" onclick="setQuickDailyScale(3)">3</button>
                    <button type="button" class="jdm-scale-btn active" data-sc="4" onclick="setQuickDailyScale(4)">4</button>
                    <button type="button" class="jdm-scale-btn" data-sc="5" onclick="setQuickDailyScale(5)">5</button>
                  </div>
                </div>
                <div class="jdm-reason-chips" id="journalMoodReasonQuickChips">
                  <button type="button" class="jdm-reason-chip" onclick="appendQuickMoodReason('Công việc')">💼 Công việc</button>
                  <button type="button" class="jdm-reason-chip" onclick="appendQuickMoodReason('Gia đình')">🏠 Gia đình</button>
                  <button type="button" class="jdm-reason-chip" onclick="appendQuickMoodReason('Bạn bè')">👯 Bạn bè</button>
                  <button type="button" class="jdm-reason-chip" onclick="appendQuickMoodReason('Sức khỏe')">💪 Sức khỏe</button>
                  <button type="button" class="jdm-reason-chip" onclick="appendQuickMoodReason('Tài chính')">💰 Tài chính</button>
                  <button type="button" class="jdm-reason-chip" onclick="appendQuickMoodReason('Chuyến đi')">✈️ Chuyến đi</button>
                </div>
                <input type="text" class="form-input jdm-reason-input" id="journalQuickMoodReason" placeholder="Ghi chú ngắn điều tạo nên cảm xúc hôm nay..." />
              </div>

              <!-- 03 · QUICK JOURNAL (4 Guided Prompts) -->
              <div class="journal-quick-card" id="journalQuickPromptsCard">
                <div class="jhm-head" style="margin-bottom:8px;">
                  <div class="jhm-title">
                    <i data-lucide="sparkles" style="width:14px;height:14px;color:var(--primary)"></i>
                    <span>03 · Viết nhật ký nhanh</span>
                  </div>
                  <button type="button" class="jhm-clear-btn" onclick="openNewJournalModal()">Trang trắng ↗</button>
                </div>
                <div class="jq-prompt-grid">
                  <button type="button" class="jq-prompt-tile" onclick="openJournalWithPrompt('happened')">
                    <span class="jqp-ico">📖</span>
                    <span class="jqp-lbl">Hôm nay đã xảy ra chuyện gì?</span>
                  </button>
                  <button type="button" class="jq-prompt-tile" onclick="openJournalWithPrompt('happy_thing')">
                    <span class="jqp-ico">☀️</span>
                    <span class="jqp-lbl">Điều gì khiến mình vui?</span>
                  </button>
                  <button type="button" class="jq-prompt-tile" onclick="openJournalWithPrompt('thought')">
                    <span class="jqp-ico">💭</span>
                    <span class="jqp-lbl">Điều gì khiến mình suy nghĩ?</span>
                  </button>
                  <button type="button" class="jq-prompt-tile" onclick="openJournalWithPrompt('gratitude')">
                    <span class="jqp-ico">🙏</span>
                    <span class="jqp-lbl">Điều biết ơn hôm nay</span>
                  </button>
                </div>
              </div>

              <!-- ON THIS DAY / THROWBACK MEMORY SPOTLIGHT -->
              <div class="journal-onthisday-card" id="journalOnThisDayCard" style="display:none;"></div>

              <!-- 04 · FILTER & SEARCH BAR -->
              <div class="journal-filter-card" id="journalFilterCard">
                <div class="journal-search-row">
                  <div class="journal-search-wrap">
                    <i data-lucide="search"></i>
                    <input type="text" class="journal-search-input" id="journalSearchInput" placeholder="Tìm kỷ niệm, #hashtag, @người, địa điểm..." oninput="setJournalSearchQuery(this.value)" />
                  </div>
                  <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openNewJournalModal()" style="height:34px;padding:0 11px;border-radius:99px;font-size:0.71rem;flex-shrink:0;">
                    <i data-lucide="plus" style="width:13px;height:13px"></i>
                    <span>Viết mới</span>
                  </button>
                </div>
                <div style="display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px;" id="journalQuickMoodChips">
                  <button type="button" class="mood-chip-btn active" data-mood="all" onclick="filterJournalByMood('all')">Tất cả</button>
                  <button type="button" class="mood-chip-btn" data-mood="great" onclick="filterJournalByMood('great')">😄 Tuyệt vời</button>
                  <button type="button" class="mood-chip-btn" data-mood="happy" onclick="filterJournalByMood('happy')">🙂 Vui vẻ</button>
                  <button type="button" class="mood-chip-btn" data-mood="neutral" onclick="filterJournalByMood('neutral')">😐 Bình thường</button>
                  <button type="button" class="mood-chip-btn" data-mood="sad" onclick="filterJournalByMood('sad')">😔 Buồn</button>
                  <button type="button" class="mood-chip-btn" data-mood="tired" onclick="filterJournalByMood('tired')">😫 Mệt mỏi</button>
                </div>
                <div class="journal-flag-row">
                  <button type="button" class="journal-flag-btn" id="journalHasPhotoFilterBtn" onclick="toggleJournalFlagFilter('photo')">📸 Ảnh</button>
                  <button type="button" class="journal-flag-btn" id="journalHasVideoFilterBtn" onclick="toggleJournalFlagFilter('video')">🎬 Video</button>
                  <button type="button" class="journal-flag-btn" id="journalHasAudioFilterBtn" onclick="toggleJournalFlagFilter('audio')">🎙️ Ghi âm</button>
                  <button type="button" class="journal-flag-btn" id="journalHasTripFilterBtn" onclick="toggleJournalFlagFilter('trip')">✈️ Chuyến đi</button>
                  <button type="button" class="journal-flag-btn" id="journalPinnedFilterBtn" onclick="toggleJournalFlagFilter('pinned')">📌 Ghim</button>
                </div>
              </div>

              <!-- MEMORY TIMELINE LIST -->
              <div id="journalEntriesContainer" style="display:flex;flex-direction:column;margin-bottom:24px;"></div>
            </div>

            <!-- PANE 1B: JOURNAL MAP (MEMORY MAP · JOURNEY MAP · MOOD MAP) -->
            <div id="journalPaneMap" class="journal-subpane" style="display:none;">
              <div class="jmap-inline-hero">
                <div class="jhm-head" style="margin-bottom:4px;">
                  <div>
                    <div class="jhm-title">
                      <i data-lucide="map-pinned" style="width:15px;height:15px;color:var(--primary)"></i>
                      <span>Bản đồ kỷ niệm · Journal Map</span>
                    </div>
                    <div style="font-size:0.68rem;color:var(--text-muted);margin-top:2px;">Những nơi bạn đã đi qua và lưu lại kỷ niệm.</div>
                  </div>
                  <button type="button" class="jc-act-btn is-active" onclick="openJournalLocationInMap()" style="height:28px;border-radius:99px;flex-shrink:0;">
                    <span>Toàn màn hình</span>
                    <i data-lucide="maximize-2" style="width:12px;height:12px"></i>
                  </button>
                </div>

                <!-- 3 KPI Counters -->
                <div class="jmap-kpi-row" id="journalMapKpiRow">
                  <div class="jmap-kpi-tile">
                    <div class="jmap-kpi-num" id="jmapKpiPlacesCount">0</div>
                    <div class="jmap-kpi-lbl">Địa điểm đã lưu</div>
                  </div>
                  <div class="jmap-kpi-tile">
                    <div class="jmap-kpi-num" id="jmapKpiMemoriesCount">0</div>
                    <div class="jmap-kpi-lbl">Kỷ niệm</div>
                  </div>
                  <div class="jmap-kpi-tile">
                    <div class="jmap-kpi-num" id="jmapKpiTripsCount">0</div>
                    <div class="jmap-kpi-lbl">Chuyến đi</div>
                  </div>
                </div>

                <!-- 3 Map Modes: Memory / Journey / Mood -->
                <div class="jmap-mode-switcher" id="journalMapModeBar">
                  <button type="button" class="jmap-mode-btn active" data-jmap-mode="memory" onclick="setJournalInlineMapMode('memory')">
                    <span>📸</span><span>Memory</span>
                  </button>
                  <button type="button" class="jmap-mode-btn" data-jmap-mode="journey" onclick="setJournalInlineMapMode('journey')">
                    <span>🧭</span><span>Journey</span>
                  </button>
                  <button type="button" class="jmap-mode-btn" data-jmap-mode="mood" onclick="setJournalInlineMapMode('mood')">
                    <span>🎭</span><span>Mood</span>
                  </button>
                </div>

                <!-- Search Location + Month & Mood Filter -->
                <div class="jmap-filter-bar">
                  <div class="journal-search-wrap jmap-search-box" style="flex:1;">
                    <i data-lucide="search"></i>
                    <input type="text" class="journal-search-input" id="journalMapSearchInput" placeholder="Tìm địa điểm đã lưu..." oninput="setJournalInlineMapSearch(this.value)" />
                  </div>
                  <select class="jmap-month-select" id="journalMapMonthSelect" onchange="setJournalInlineMapMonth(this.value)" title="Lọc theo tháng">
                    <option value="">Tất cả tháng</option>
                  </select>
                </div>

                <div class="jmap-mood-filter-strip" id="journalMapMoodFilterRow">
                  <button type="button" class="jmap-mood-chip active" data-jmood-filter="all" onclick="setJournalInlineMapMood('all')">Tất cả</button>
                  <button type="button" class="jmap-mood-chip" data-jmood-filter="great" onclick="setJournalInlineMapMood('great')">😄 Tuyệt</button>
                  <button type="button" class="jmap-mood-chip" data-jmood-filter="happy" onclick="setJournalInlineMapMood('happy')">🙂 Vui</button>
                  <button type="button" class="jmap-mood-chip" data-jmood-filter="neutral" onclick="setJournalInlineMapMood('neutral')">😐 Bình thường</button>
                  <button type="button" class="jmap-mood-chip" data-jmood-filter="sad" onclick="setJournalInlineMapMood('sad')">😔 Buồn</button>
                  <button type="button" class="jmap-mood-chip" data-jmood-filter="tired" onclick="setJournalInlineMapMood('tired')">😫 Mệt</button>
                </div>

                <div class="jmap-inline-trip-bar" id="journalInlineTripBar"></div>
                <div style="font-size:0.69rem;font-weight:700;color:var(--text-secondary);margin:4px 0 6px;" id="journalInlineMapStatsText">
                  Đang tải bản đồ kỷ niệm...
                </div>
                <div class="jmap-inline-canvas" id="journalInlineMapCanvas"></div>
                <div id="journalMapMoodSummaryStrip" class="jmap-mood-summary-strip" style="display:none;"></div>
              </div>

              <div class="jhm-head" style="margin:6px 2px 8px;">
                <div class="jhm-title">
                  <i data-lucide="map-pin" style="width:14px;height:14px;color:var(--primary)"></i>
                  <span id="journalInlineStopsHeading">Địa điểm gần đây</span>
                </div>
                <span style="font-size:0.66rem;font-weight:700;color:var(--text-muted);" id="journalInlineStopsHint">Chạm để xem toàn bộ nhật ký tại điểm</span>
              </div>
              <div id="journalInlineStopsList" style="margin-bottom:24px;"></div>
            </div>

            <!-- PANE 2: MONTHLY CALENDAR & MONTHLY PHOTO/VIDEO ALBUM -->
            <div id="journalPaneCalendar" class="journal-subpane" style="display:none;">
              <div class="journal-calendar-card" id="journalCalendarCard">
                <div class="jcal-nav-row">
                  <button type="button" class="jc-act-btn" onclick="shiftJournalCalendarMonth(-1)">‹ Tháng trước</button>
                  <div class="jcal-month-title" id="journalCalendarMonthLabel">Tháng 12/2026</div>
                  <button type="button" class="jc-act-btn" onclick="shiftJournalCalendarMonth(1)">Tháng sau ›</button>
                </div>
                <div class="jcal-weekdays">
                  <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
                </div>
                <div class="jcal-grid" id="journalMonthCalendarGrid"></div>
                <div class="jcal-legend">
                  <span><i class="jcal-lg-dot mood-great"></i> Tuyệt</span>
                  <span><i class="jcal-lg-dot mood-happy"></i> Vui</span>
                  <span><i class="jcal-lg-dot mood-neutral"></i> Bình thường</span>
                  <span><i class="jcal-lg-dot mood-sad"></i> Buồn</span>
                  <span><i class="jcal-lg-dot mood-tired"></i> Mệt</span>
                  <span>• 📷/🎬/📍</span>
                </div>
              </div>

              <!-- Selected Calendar Day Entries -->
              <div id="journalCalendarDayDetail" class="jcal-day-detail"></div>

              <!-- Journal Map Integration Card inside Lịch & Album -->
              <div class="journal-album-card" id="journalCalendarMapTeaserCard"></div>

              <!-- Monthly Memory Album -->
              <div class="journal-album-card" id="journalMonthlyAlbumCard">
                <div class="jhm-head">
                  <div class="jhm-title">
                    <i data-lucide="images" style="width:14px;height:14px;color:var(--primary)"></i>
                    <span>Album kỷ niệm theo tháng</span>
                  </div>
                </div>
                <div id="journalAlbumContainer"></div>
              </div>
            </div>

            <!-- PANE 3: PERSONAL STATISTICS & MOOD CHARTS (7D / 30D) -->
            <div id="journalPaneStats" class="journal-subpane" style="display:none;">
              <div class="journal-stats-card" id="journalStatsKpiCard">
                <div class="jhm-head">
                  <div class="jhm-title">
                    <i data-lucide="bar-chart-3" style="width:14px;height:14px;color:var(--primary)"></i>
                    <span>06 · Thống kê cá nhân</span>
                  </div>
                </div>
                <div class="jstat-kpi-grid" id="journalStatsKpiGrid"></div>
              </div>

              <!-- 7-day / 30-day Mood Chart Card -->
              <div class="journal-insights-card" id="journalInsightsCard">
                <div class="jhm-head">
                  <div class="jhm-title">
                    <i data-lucide="smile" style="width:14px;height:14px;color:var(--primary)"></i>
                    <span>Biểu đồ tâm trạng</span>
                  </div>
                  <div class="jchart-range-pills">
                    <button type="button" class="journal-flag-btn active" id="journalChart7dBtn" onclick="switchJournalChartRange(7)">7 ngày</button>
                    <button type="button" class="journal-flag-btn" id="journalChart30dBtn" onclick="switchJournalChartRange(30)">30 ngày</button>
                  </div>
                </div>
                <div style="height:175px;position:relative;margin-bottom:10px;">
                  <canvas id="journalMoodTrendCanvas"></canvas>
                </div>
                <div id="journalHappyDaySpotlight" class="jstat-spotlight"></div>

                <div style="font-size:0.72rem;font-weight:800;color:var(--text-secondary);margin:10px 0 6px;">Nhịp độ 28 ngày gần đây:</div>
                <div class="jhm-grid" id="journalMoodHeatmapGrid"></div>
                <div id="journalMoodReasonBars" class="jstat-reasons-wrap"></div>
                <div class="journal-spend-compare" id="journalMoodSpendCompare"></div>
              </div>
            </div>
          </div>
        </section>

        <!-- ======================================================================
           TAB: MỤC TIÊU TIẾT KIỆM & HŨ TÀI CHÍNH (#screen-savings)
           ====================================================================== -->
        <section class="screen-view" id="screen-savings">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Quay lại">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Tiết kiệm</div>
          </div>

          <!-- Theme-Synced Savings Hero Card -->
          <div
            class="hero-balance-card savings-hero-sync"
            style="margin-bottom: 10px"
          >
            <div>
              <div
                style="
                  font-size: 0.7rem;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.05em;
                  color: rgba(255, 255, 255, 0.8);
                "
              >
                Tổng quỹ đã tích lũy
              </div>
              <div
                id="savingsHeroTotalAccumulated"
                style="font-size: 1.65rem; font-weight: 800; margin-top: 2px"
              >
                0 ₫
              </div>
            </div>

            <!-- Overall Savings Progress -->
            <div
              class="savings-progress-track"
              style="margin-top: 14px; background: rgba(255, 255, 255, 0.2) !important"
            >
              <div
                id="savingsHeroOverallBar"
                class="savings-progress-bar"
                style="width: 0%; background: #f472b6"
              ></div>
            </div>
            <div
              style="
                display: flex;
                justify-content: space-between;
                font-size: 0.7rem;
                color: rgba(255, 255, 255, 0.9);
              "
            >
              <span id="savingsHeroOverallTargetText">Mục tiêu: 0 ₫</span>
              <span id="savingsHeroOverallPctText">0%</span>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-size:0.78rem;font-weight:800;color:var(--text-primary)">Quỹ mục tiêu của bạn</span>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openCreateSavingsGoalModal()" style="height:32px;padding:0 12px;border-radius:12px;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Thêm mục tiêu</span>
            </button>
          </div>

          <!-- Savings Goals List Container -->
          <div
            id="savingsGoalsListContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 10px;
              margin-bottom: 24px;
            "
          ></div>
        </section>
`;
