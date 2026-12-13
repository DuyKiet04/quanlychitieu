/* ==========================================================================
   FINMASTER SPA VIEW: SPOTLIGHT SEARCH, LOCK, NOTIFICATIONS & EXTRA MODALS
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["modals-tx-extras"] = () => `<!-- MODAL: BỘ LỌC & SẮP XẾP SỔ GIAO DỊCH CHUYÊN SÂU -->
<div class="modal-overlay" id="txFilterModal">
  <div class="bottom-sheet" style="max-height: 92vh; display: flex; flex-direction: column">
    <div class="sheet-handle-bar"></div>

    <!-- Sheet Header -->
    <div class="sheet-header" style="flex-shrink: 0">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
        <i data-lucide="sliders-horizontal" style="width: 16px; height: 16px; color: var(--primary)"></i>
        <span>Bộ lọc</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px">
        <button type="button" onclick="resetTxFilterForm()" style="
                font-size: 0.78rem;
                font-weight: 700;
                color: var(--text-secondary);
                background: none;
                border: none;
                cursor: pointer;
                padding: 4px 8px;
              ">
          Đặt lại
        </button>
        <button class="btn-icon-subtle" onclick="closeTxFilterModal()">
          <i data-lucide="x" style="width: 18px; height: 18px"></i>
        </button>
      </div>
    </div>

    <!-- Sheet Scrollable Body -->
    <div class="sheet-body" style="flex: 1; overflow-y: auto; padding-bottom: 16px">
      <!-- 1. THỨ TỰ SẮP XẾP -->
      <div class="form-group">
        <label class="form-label">Thứ tự sắp xếp</label>
        <div class="modal-period-capsule-bar" id="modalTxSortBtns" style="margin-bottom: 0">
          <button type="button" class="modal-period-pill-btn active" data-txsort="date_desc"
            onclick="setTxFilterSort('date_desc')">
            Mới nhất
          </button>
          <button type="button" class="modal-period-pill-btn" data-txsort="date_asc"
            onclick="setTxFilterSort('date_asc')">
            Cũ nhất
          </button>
          <button type="button" class="modal-period-pill-btn" data-txsort="amount_desc"
            onclick="setTxFilterSort('amount_desc')">
            Tiền lớn &darr;
          </button>
          <button type="button" class="modal-period-pill-btn" data-txsort="amount_asc"
            onclick="setTxFilterSort('amount_asc')">
            Tiền nhỏ &uarr;
          </button>
        </div>
      </div>

      <!-- 2. LOẠI GIAO DỊCH -->
      <div class="form-group">
        <label class="form-label">Loại giao dịch</label>
        <div class="filter-chip-scroll" id="modalTxTypeBtns">
          <button type="button" class="filter-pill-chip active" data-txtype="all" onclick="setTxFilterType('all')">
            Tất cả
          </button>
          <button type="button" class="filter-pill-chip" data-txtype="expense" onclick="setTxFilterType('expense')">
            <span style="color: var(--expense); font-weight: 900">&bull;</span>
            Chi tiêu
          </button>
          <button type="button" class="filter-pill-chip" data-txtype="income" onclick="setTxFilterType('income')">
            <span style="color: var(--income); font-weight: 900">&bull;</span>
            Thu nhập
          </button>
          <button type="button" class="filter-pill-chip" data-txtype="transfer" onclick="setTxFilterType('transfer')">
            <i data-lucide="arrow-left-right" style="width: 13px; height: 13px"></i>
            Chuyển ví
          </button>
          <button type="button" class="filter-pill-chip" data-txtype="work" onclick="setTxFilterType('work')">
            <i data-lucide="briefcase" style="width: 13px; height: 13px; color: var(--work)"></i>
            Đi làm
          </button>
          <button type="button" class="filter-pill-chip" data-txtype="future" onclick="setTxFilterType('future')">
            <i data-lucide="clock" style="width: 13px; height: 13px"></i> Dự
            kiến
          </button>
        </div>
      </div>

      <!-- 3. DANH MỤC GIAO DỊCH -->
      <div class="form-group">
        <label class="form-label">Danh mục giao dịch</label>
        <select class="form-input" id="modalTxCategorySelect" onchange="onTxFilterChangeLiveCount()"
          style="font-weight: 600">
          <option value="all">Tất cả danh mục</option>
        </select>
      </div>

      <!-- 4. VÍ TÀI KHOẢN -->
      <div class="form-group">
        <label class="form-label">Ví / Tài khoản</label>
        <select class="form-input" id="modalTxWalletSelect" onchange="onTxFilterChangeLiveCount()"
          style="font-weight: 600">
          <option value="all">Tất cả các ví</option>
        </select>
      </div>

      <!-- 5. KHOẢNG THỜI GIAN -->
      <div class="form-group">
        <label class="form-label">Khoảng thời gian</label>
        <div class="modal-period-capsule-bar" id="modalTxPeriodBtns" style="margin-bottom: 8px">
          <button type="button" class="modal-period-pill-btn active" data-txperiod="all"
            onclick="setTxFilterPeriod('all')">
            Tất cả
          </button>
          <button type="button" class="modal-period-pill-btn" data-txperiod="today"
            onclick="setTxFilterPeriod('today')">
            Hôm nay
          </button>
          <button type="button" class="modal-period-pill-btn" data-txperiod="7d" onclick="setTxFilterPeriod('7d')">
            7N
          </button>
          <button type="button" class="modal-period-pill-btn" data-txperiod="this_month"
            onclick="setTxFilterPeriod('this_month')">
            Tháng này
          </button>
          <button type="button" class="modal-period-pill-btn" data-txperiod="last_month"
            onclick="setTxFilterPeriod('last_month')">
            Tháng trước
          </button>
        </div>
        <div style="
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
                width: 100%;
                box-sizing: border-box;
                overflow: hidden;
              ">
          <div style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                ">
            <span style="
                    font-size: 0.68rem;
                    color: var(--text-secondary);
                    margin-bottom: 2px;
                    display: block;
                    font-weight: 600;
                  ">Từ ngày:</span>
            <input type="date" class="form-input" id="modalTxFilterStartDate" onchange="onTxFilterCustomDateChange()"
              style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  " />
          </div>
          <div style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                ">
            <span style="
                    font-size: 0.68rem;
                    color: var(--text-secondary);
                    margin-bottom: 2px;
                    display: block;
                    font-weight: 600;
                  ">Đến ngày:</span>
            <input type="date" class="form-input" id="modalTxFilterEndDate" onchange="onTxFilterCustomDateChange()"
              style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  " />
          </div>
        </div>
      </div>

      <!-- 6. KHOẢNG SỐ TIỀN (MIN - MAX) -->
      <div class="form-group">
        <label class="form-label">Khoảng số tiền (VNĐ)</label>
        <div style="
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
                margin-bottom: 6px;
                width: 100%;
                box-sizing: border-box;
                overflow: hidden;
              ">
          <input type="number" class="form-input" id="modalTxFilterMinAmount" placeholder="Tối thiểu: 0 ₫"
            oninput="onTxFilterChangeLiveCount()" style="
                  width: 100%;
                  min-width: 0;
                  max-width: 100%;
                  box-sizing: border-box;
                " />
          <input type="number" class="form-input" id="modalTxFilterMaxAmount" placeholder="Tối đa: Không giới hạn"
            oninput="onTxFilterChangeLiveCount()" style="
                  width: 100%;
                  min-width: 0;
                  max-width: 100%;
                  box-sizing: border-box;
                " />
        </div>
        <div class="filter-chip-scroll" style="gap: 5px">
          <button type="button" class="filter-pill-chip" style="font-size: 0.7rem; height: 28px; padding: 0 8px"
            onclick="setTxAmountShortcut(0, 100000)">
            &lt; 100k
          </button>
          <button type="button" class="filter-pill-chip" style="font-size: 0.7rem; height: 28px; padding: 0 8px"
            onclick="setTxAmountShortcut(100000, 500000)">
            100k - 500k
          </button>
          <button type="button" class="filter-pill-chip" style="font-size: 0.7rem; height: 28px; padding: 0 8px"
            onclick="setTxAmountShortcut(500000, 2000000)">
            500k - 2Tr
          </button>
          <button type="button" class="filter-pill-chip" style="font-size: 0.7rem; height: 28px; padding: 0 8px"
            onclick="setTxAmountShortcut(2000000, 0)">
            &gt; 2Tr
          </button>
        </div>
      </div>

      <!-- 7. TÙY CHỌN NÂNG CAO (HÓA ĐƠN & TỌA ĐỘ GPS) -->
      <div class="form-group" style="margin-bottom: 6px">
        <label class="form-label">Đặc điểm giao dịch</label>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
          <label class="filter-pill-chip" id="modalTxHasReceiptLabel"
            style="justify-content: flex-start; cursor: pointer">
            <input type="checkbox" id="modalTxHasReceiptCheckbox" onchange="onTxFilterChangeLiveCount()"
              style="accent-color: var(--primary)" />
            <i data-lucide="paperclip" style="width: 14px; height: 14px"></i>
            <span>Có hóa đơn</span>
          </label>
          <label class="filter-pill-chip" id="modalTxHasLocationLabel"
            style="justify-content: flex-start; cursor: pointer">
            <input type="checkbox" id="modalTxHasLocationCheckbox" onchange="onTxFilterChangeLiveCount()"
              style="accent-color: var(--primary)" />
            <i data-lucide="map-pin" style="width: 14px; height: 14px; color: var(--mint)"></i>
            <span>Có GPS</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Sheet Footer: Live Match Counter & Dual Filter Slider -->
    <div style="
            padding: 10px 16px 16px;
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-card);
            display: flex;
            flex-direction: column;
            gap: 8px;
            flex-shrink: 0;
          ">
      <div style="font-size: 0.78rem; color: var(--text-secondary); text-align: center">
        Kết quả phù hợp:
        <b id="modalTxLiveMatchCount" style="color: var(--primary); font-size: 1rem">0</b>
        giao dịch
      </div>
      <div class="swipe-container compact dual-swipe-container" id="swipeTxFilterDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
        <div class="dual-swipe-fill-left"></div>
        <div class="dual-swipe-fill-right"></div>
        <div class="dual-swipe-labels">
          <span class="dual-swipe-lbl left"><i data-lucide="rotate-ccw" style="width:13px;height:13px"></i><span data-dual-text>Đặt lại</span></span>
          <span class="dual-swipe-lbl right"><span data-dual-text>Áp dụng lọc</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
        </div>
        <div class="dual-swipe-status"></div>
        <div class="swipe-thumb dual-swipe-thumb">
          <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
        </div>
      </div>
    </div>
  </div>
</div>
<!-- MODAL: VIẾT NHẬT KÝ CÁ NHÂN & KỶ NIỆM -->
<div class="modal-overlay" id="journalEntryModal">
  <div class="bottom-sheet">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 6px; min-width: 0;">
        <i data-lucide="book-open" style="width: 18px; height: 18px; color: var(--primary); flex-shrink:0;"></i>
        <span id="journalModalTitle">Viết nhật ký cá nhân</span>
        <span class="jmodal-draft-pill" id="journalDraftStatusPill" style="display:none;">✓ Đã lưu nháp</span>
      </div>
      <button type="button" class="btn-icon-subtle" onclick="closeJournalModal()">
        <i data-lucide="x" style="width: 18px; height: 18px"></i>
      </button>
    </div>
    <div class="sheet-body">
      <form id="journalEntryForm" onsubmit="event.preventDefault(); saveJournalEntry();" oninput="scheduleJournalDraftAutosave()">
        <input type="hidden" id="journalEntryId" />

        <!-- Ngày ghi chép + Ghim -->
        <div class="form-row-2" style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;">
          <div class="form-group" style="width: 100%; box-sizing: border-box; margin-bottom:0;">
            <label class="form-label">Ngày kỷ niệm</label>
            <input type="date" class="form-input" id="journalEntryDate"
              onchange="renderJournalDateTxPicker(this.value); scheduleJournalDraftAutosave()"
              style="width: 100%; min-width: 0; box-sizing: border-box" required />
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 11px;border-radius:12px;border:1px solid var(--border-card);background:var(--bg-card-subtle);font-size:0.74rem;font-weight:800;color:var(--text-primary);cursor:pointer;">
            <input type="checkbox" id="journalPinEntryToggle" style="accent-color:var(--primary);" />
            <span>📌 Ghim</span>
          </label>
        </div>

        <!-- Cảm xúc ngày hôm nay + Thang điểm 1-5 + Nguyên nhân -->
        <div class="form-group" style="margin-top:10px;">
          <label class="form-label">Cảm xúc của bạn hôm nay</label>
          <div style="display: flex; gap: 6px; flex-wrap: wrap" id="journalModalMoodSelector">
            <button type="button" class="mood-chip-btn active" data-jmood="great" onclick="selectJournalMood('great')">😄 Tuyệt vời</button>
            <button type="button" class="mood-chip-btn" data-jmood="happy" onclick="selectJournalMood('happy')">🙂 Vui vẻ</button>
            <button type="button" class="mood-chip-btn" data-jmood="neutral" onclick="selectJournalMood('neutral')">😐 Bình thường</button>
            <button type="button" class="mood-chip-btn" data-jmood="sad" onclick="selectJournalMood('sad')">😔 Buồn</button>
            <button type="button" class="mood-chip-btn" data-jmood="tired" onclick="selectJournalMood('tired')">😫 Mệt mỏi</button>
          </div>
          <input type="hidden" id="journalEntryMood" value="great" />
        </div>

        <div class="form-group">
          <label class="form-label">Thang điểm tâm trạng (1–5) & Nguyên nhân</label>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <div id="journalStarSelector" style="display:flex;gap:6px;font-size:1.45rem;cursor:pointer;color:#d97706;">
              <span onclick="setJournalStars(1)">★</span>
              <span onclick="setJournalStars(2)">★</span>
              <span onclick="setJournalStars(3)">★</span>
              <span onclick="setJournalStars(4)">★</span>
              <span onclick="setJournalStars(5)">★</span>
            </div>
            <span id="journalStarsLabel" style="font-size: 0.8rem; font-weight: 800; color: #b45309">5/5 - Tuyệt vời</span>
          </div>
          <input type="hidden" id="journalEntryRating" value="5" />
          <input type="text" class="form-input" id="journalEntryMoodReason"
            placeholder="Nguyên nhân cảm xúc (vd: Gặp bạn cũ, hoàn thành dự án, ngủ ngon...)" />
        </div>

        <!-- Khung gợi ý phản tư 1 chạm -->
        <div class="form-group">
          <label class="form-label">Gợi ý viết nhanh</label>
          <div class="journal-prompt-chips" id="journalPromptChips">
            <button type="button" class="journal-prompt-chip" onclick="insertJournalPrompt('happened')">📖 Chuyện hôm nay</button>
            <button type="button" class="journal-prompt-chip" onclick="insertJournalPrompt('happy_thing')">☀️ Điều làm mình vui</button>
            <button type="button" class="journal-prompt-chip" onclick="insertJournalPrompt('thought')">💭 Điều khiến suy nghĩ</button>
            <button type="button" class="journal-prompt-chip" onclick="insertJournalPrompt('gratitude')">🙏 Điều biết ơn</button>
          </div>
        </div>

        <!-- Tiêu đề & Rich Text Markdown + Dictation -->
        <div class="form-group">
          <label class="form-label">Tiêu đề trang nhật ký</label>
          <input type="text" class="form-input" id="journalEntrySubject"
            placeholder="Ví dụ: Buổi chiều bình yên ở Đà Lạt, Sinh nhật đáng nhớ..." required style="font-weight: 700" />
        </div>

        <div class="form-group">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;">
            <label class="form-label" style="margin:0;">Nội dung nhật ký</label>
            <button
              type="button"
              id="journalVoiceInputBtn"
              class="journal-voice-btn"
              title="Chuyển giọng nói thành chữ"
              onclick="startVoiceInputForTarget('journalEntryContent', { mode: 'journal', buttonId: 'journalVoiceInputBtn', append: true })"
            >
              <i data-lucide="mic" style="width: 14px; height: 14px"></i>
            </button>
          </div>
          <div class="journal-md-toolbar">
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('bold')" title="In đậm"><b>B</b></button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('italic')" title="In nghiêng"><i>I</i></button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('list')" title="Danh sách">• List</button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('todo')" title="Checklist">☑ Mục</button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('quote')" title="Trích dẫn">❝ Quote</button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('emoji', '😊')">😊</button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('emoji', '❤️')">❤️</button>
            <button type="button" class="jmd-btn" onclick="applyJournalMarkdown('emoji', '✨')">✨</button>
          </div>
          <div class="journal-textarea-wrap">
            <textarea class="form-input" id="journalEntryContent" rows="4"
              placeholder="Hôm nay bạn cảm thấy thế nào? Kể lại câu chuyện hôm nay bằng văn bản, danh sách, ghi âm hoặc hình ảnh..."
              style="height: auto; padding: 10px 12px; resize: vertical"></textarea>
          </div>
        </div>

        <!-- Kỷ niệm đa phương tiện: Nhiều Ảnh, Video & Ghi âm giọng nói -->
        <div class="form-group">
          <label class="form-label">Ảnh, Video & Ghi âm kỷ niệm</label>
          <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px">
            <button type="button" class="btn-wizard-back" onclick="document.getElementById('journalCameraInput').click()"
              style="height:36px;font-size:0.68rem;display:flex;align-items:center;justify-content:center;gap:4px;">
              <i data-lucide="camera" style="width: 13px; height: 13px; color: var(--primary)"></i>
              Chụp
            </button>
            <button type="button" class="btn-wizard-back" onclick="document.getElementById('journalGalleryInput').click()"
              style="height:36px;font-size:0.68rem;display:flex;align-items:center;justify-content:center;gap:4px;">
              <i data-lucide="images" style="width: 13px; height: 13px; color: var(--primary)"></i>
              Nhiều ảnh
            </button>
            <button type="button" class="btn-wizard-back" onclick="document.getElementById('journalVideoInput').click()"
              style="height:36px;font-size:0.68rem;display:flex;align-items:center;justify-content:center;gap:4px;">
              <i data-lucide="video" style="width: 13px; height: 13px; color: var(--primary)"></i>
              Video
            </button>
            <button type="button" class="btn-wizard-back" id="journalAudioRecBtn" onclick="toggleJournalAudioRecording()"
              style="height:36px;font-size:0.68rem;display:flex;align-items:center;justify-content:center;gap:4px;">
              <i data-lucide="audio-lines" style="width: 13px; height: 13px; color: var(--expense)"></i>
              <span id="journalAudioRecLabel">Ghi âm</span>
            </button>
          </div>
          <input type="file" id="journalCameraInput" accept="image/*" capture="environment" style="display: none"
            onchange="handleJournalMultiPhotoChange(event.target.files)" />
          <input type="file" id="journalGalleryInput" accept="image/*" multiple style="display: none"
            onchange="handleJournalMultiPhotoChange(event.target.files)" />
          <input type="file" id="journalVideoInput" accept="video/*" style="display: none"
            onchange="handleJournalVideoChange(event.target.files[0])" />

          <div class="jmodal-media-strip" id="journalModalMediaStrip" style="display:none;"></div>
          <div class="jmodal-audio-rec-bar" id="journalModalAudiosList" style="display:none;"></div>

          <!-- Hidden legacy hooks preserved -->
          <div id="journalPhotoPreviewBox" style="display:none;"><img id="journalPhotoPreviewImg" src="" alt="" /><span id="journalPhotoSizeText"></span></div>
          <input type="hidden" id="journalEntryPhoto" value="" />
        </div>

        <!-- Địa điểm, Người liên quan & Chuyến đi/Sự kiện -->
        <div class="form-group">
          <label class="form-label">Địa điểm, Người liên quan & Chuyến đi</label>
          <div style="display:flex;gap:6px;margin-bottom:6px;align-items:center;">
            <input type="text" class="form-input" id="journalEntryLocation" placeholder="📍 Tìm hoặc nhập địa điểm (vd: Hồ Tây, Đà Lạt...)" style="flex:1;" onfocus="updateJournalLocationSuggestions(this.value)" oninput="markJournalLocationManual(); updateJournalLocationSuggestions(this.value);" />
            <button type="button" class="jc-act-btn" id="journalClearLocationBtn" onclick="clearJournalLocation()" title="Xóa địa điểm" style="height:38px;width:36px;padding:0;justify-content:center;flex-shrink:0;display:none;">
              <i data-lucide="x" style="width:14px;height:14px"></i>
            </button>
            <button type="button" class="jc-act-btn" id="journalGpsFillBtn" onclick="fillJournalGpsLocation()" style="height:38px;flex-shrink:0;">
              <i data-lucide="map-pin" style="width:13px;height:13px"></i>
              <span>GPS</span>
            </button>
          </div>
          <div id="journalLocationStatusText" class="journal-loc-status-hint" style="display:none;font-size:0.68rem;font-weight:700;color:var(--text-muted);margin:-2px 0 6px;align-items:center;gap:4px;"></div>
          <div id="journalLocationSuggestions" class="jloc-suggest-box" style="display:none;"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <input type="text" class="form-input" id="journalEntryPeople" placeholder="👥 Người (@An, Gia đình)" />
            <input type="text" class="form-input" id="journalEntryTrip" placeholder="✈️ Chuyến đi / Sự kiện" />
          </div>
        </div>

        <!-- Thẻ Hashtag nhanh + ô nhập -->
        <div class="form-group">
          <label class="form-label">Thẻ Hashtag</label>
          <div class="journal-quick-tags" id="journalQuickTagChips" style="margin-bottom:6px;">
            <button type="button" class="journal-prompt-chip" onclick="toggleJournalTagChip('#CongViec')">#CongViec</button>
            <button type="button" class="journal-prompt-chip" onclick="toggleJournalTagChip('#GiaDinh')">#GiaDinh</button>
            <button type="button" class="journal-prompt-chip" onclick="toggleJournalTagChip('#DuLich')">#DuLich</button>
            <button type="button" class="journal-prompt-chip" onclick="toggleJournalTagChip('#KyNiem')">#KyNiem</button>
            <button type="button" class="journal-prompt-chip" onclick="toggleJournalTagChip('#BietOn')">#BietOn</button>
          </div>
          <input type="text" class="form-input" id="journalEntryTags"
            placeholder="#CongViec, #GiaDinh, #DuLich" />
        </div>

        <!-- Tùy chọn phụ: Gắn giao dịch chi tiêu ngày này (gấp gọn để không rối mắt) -->
        <details class="form-group" id="journalLinkedTxSection" style="margin-bottom:4px;">
          <summary style="font-size:0.72rem;font-weight:800;color:var(--text-secondary);cursor:pointer;user-select:none;">
            💳 Gắn khoản chi/thu ngày này (tùy chọn)
          </summary>
          <div class="journal-linked-tx-list" id="journalLinkedTxPicker" style="margin-top:6px;"></div>
        </details>
      </form>
    </div>
    <div class="sheet-sticky-footer">
      <div class="swipe-container compact journal-swipe" id="swipeJournalFormConfirm" data-no-sheet-drag="true">
        <div class="swipe-track-fill"></div>
        <div class="swipe-text">Trượt sang phải để lưu nhật ký</div>
        <div class="swipe-thumb">
          <i data-lucide="arrow-right" style="width: 18px; height: 18px"></i>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- LIGHTBOX PHÓNG TO ẢNH NHẬT KÝ -->
<div class="journal-photo-lightbox" id="journalPhotoLightbox" onclick="if(event.target===this) closeJournalPhotoViewer()">
  <button type="button" class="jpl-close-btn" onclick="closeJournalPhotoViewer()" aria-label="Đóng ảnh">✕</button>
  <img id="journalPhotoLightboxImg" src="" alt="Ảnh nhật ký phóng to" />
</div>

<!-- MODAL: ĐỌC CHI TIẾT TRANG NHẬT KÝ -->
<div class="modal-overlay" id="journalReaderModal">
  <div class="bottom-sheet" style="max-height: 92dvh;">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display:flex;align-items:center;gap:7px;">
        <i data-lucide="book-open" style="width:18px;height:18px;color:var(--primary)"></i>
        <span id="journalReaderDateTitle">Trang nhật ký</span>
      </div>
      <div style="display:inline-flex;align-items:center;gap:6px;">
        <button type="button" class="jc-act-btn" id="journalReaderPinBtn" title="Ghim kỷ niệm">
          <span>📌</span><span>Ghim</span>
        </button>
        <button type="button" class="btn-icon-subtle" onclick="closeJournalReaderModal()" aria-label="Đóng">
          <i data-lucide="x" style="width: 18px; height: 18px"></i>
        </button>
      </div>
    </div>
    <div class="sheet-body" id="journalReaderBody" style="padding-bottom: 12px;"></div>
    <div class="sheet-sticky-footer" id="journalReaderFooter" style="padding:10px 18px 14px;"></div>
  </div>
</div>

<!-- MODAL: CHI TIẾT ĐỊA ĐIỂM KỶ NIỆM (MULTI-ENTRY PLACE SHEET) -->
<div class="modal-overlay" id="journalPlaceModal">
  <div class="bottom-sheet" style="max-height: 92dvh;">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div style="min-width:0;flex:1;">
        <div class="sheet-title" style="display:flex;align-items:center;gap:7px;">
          <i data-lucide="map-pin" style="width:18px;height:18px;color:var(--primary);flex-shrink:0;"></i>
          <span id="journalPlaceModalTitle" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Địa điểm kỷ niệm</span>
        </div>
        <div id="journalPlaceModalSubtitle" style="font-size:0.68rem;font-weight:700;color:var(--text-secondary);margin-top:2px;"></div>
      </div>
      <button type="button" class="btn-icon-subtle" onclick="closeJournalPlaceModal()" aria-label="Đóng">
        <i data-lucide="x" style="width: 18px; height: 18px"></i>
      </button>
    </div>
    <div class="sheet-body" id="journalPlaceBody" style="padding-bottom: 12px;"></div>
    <div class="sheet-sticky-footer" id="journalPlaceFooter" style="padding:10px 18px 14px;"></div>
  </div>
</div>

<!-- MODAL: TẠO / SỬA MỤC TIÊU TIẾT KIỆM -->
<div class="modal-overlay" id="savingsGoalModal">
  <div class="bottom-sheet" style="max-height: 90vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
        <i data-lucide="piggy-bank" style="width: 18px; height: 18px; color: #db2777"></i>
        <span id="savingsGoalModalTitle">Mục tiêu tiết kiệm mới</span>
      </div>
      <button class="btn-icon-subtle" onclick="closeSavingsGoalModal()">
        <i data-lucide="x" style="width: 18px; height: 18px"></i>
      </button>
    </div>
    <div class="sheet-body">
      <form id="savingsGoalForm" onsubmit="
              event.preventDefault();
              saveSavingsGoal();
            ">
        <input type="hidden" id="savingsGoalId" />

        <div class="form-group">
          <label class="form-label">Tên mục tiêu / Quỹ</label>
          <input type="text" class="form-input" id="savingsGoalName"
            placeholder="Ví dụ: Mua iPhone mới, Quỹ khẩn cấp, Du lịch Đà Lạt..." required style="font-weight: 700" />
        </div>

        <div class="form-group">
          <label class="form-label">Số tiền mục tiêu (₫)</label>
          <input type="text" inputmode="numeric" class="form-input" id="savingsGoalTargetAmount"
            placeholder="30.000.000" required style="font-size: 1.15rem; font-weight: 800; color: #db2777" />
        </div>

        <div class="form-group">
          <label class="form-label">Số tiền đã tích lũy hiện tại (₫)</label>
          <input type="text" inputmode="numeric" class="form-input" id="savingsGoalCurrentAmount"
            placeholder="5.000.000" style="font-size: 1.05rem; font-weight: 700" />
        </div>

        <div class="form-group" style="width: 100%; box-sizing: border-box">
          <label class="form-label">Hạn chót mục tiêu (Deadline)</label>
          <input type="date" class="form-input" id="savingsGoalDeadline"
            style="width: 100%; min-width: 0; box-sizing: border-box" />
        </div>

        <div class="form-group">
          <label class="form-label">Biểu tượng & Màu sắc</label>
          <div style="display: flex; gap: 8px; align-items: center">
            <select class="form-input" id="savingsGoalIcon" style="font-weight: 600">
              <option value="piggy-bank">🐷 Heo đất / Tiết kiệm</option>
              <option value="laptop">💻 MacBook / Thiết bị</option>
              <option value="plane">✈️ Du lịch / Nghỉ dưỡng</option>
              <option value="car">🚗 Mua xe / Phương tiện</option>
              <option value="home">🏠 Mua nhà / Nội thất</option>
              <option value="shield-check">🛡️ Quỹ khẩn cấp</option>
              <option value="heart">❤️ Sức khỏe & Gia đình</option>
              <option value="gem">💎 Đầu tư / Tích sản</option>
            </select>
          </div>
        </div>

        <div class="swipe-container compact savings-swipe" id="swipeSavingsGoalConfirm" data-no-sheet-drag="true" style="margin-top: 10px">
          <div class="swipe-track-fill"></div>
          <div class="swipe-text">Trượt sang phải để lưu mục tiêu</div>
          <div class="swipe-thumb">
            <i data-lucide="arrow-right" style="width: 18px; height: 18px"></i>
          </div>
        </div>
      </form>
    </div>
  </div>
</div>

<!-- MODAL: NẠP TIỀN VÀO MỤC TIÊU TIẾT KIỆM -->
<div class="modal-overlay" id="depositSavingsModal">
  <div class="bottom-sheet" style="max-height: 85vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
        <i data-lucide="plus-circle" style="width: 18px; height: 18px; color: var(--income)"></i>
        <span>Nạp tiền vào quỹ tiết kiệm</span>
      </div>
      <button class="btn-icon-subtle" onclick="closeDepositSavingsModal()">
        <i data-lucide="x" style="width: 18px; height: 18px"></i>
      </button>
    </div>
    <div class="sheet-body">
      <form id="depositSavingsForm" onsubmit="
              event.preventDefault();
              submitDepositSavings();
            ">
        <input type="hidden" id="depositGoalId" />
        <div class="surface-inset-box" style="padding: 12px; margin-bottom: 14px">
          <div style="
                  font-size: 0.72rem;
                  color: var(--text-secondary);
                  font-weight: 700;
                  text-transform: uppercase;
                ">
            Mục tiêu
          </div>
          <div id="depositGoalNameText" style="
                  font-size: 1rem;
                  font-weight: 800;
                  color: var(--text-primary);
                  margin-top: 2px;
                ">
            Tên mục tiêu
          </div>
          <div id="depositGoalCurrentProgressText" style="
                  font-size: 0.74rem;
                  color: var(--mint);
                  font-weight: 700;
                  margin-top: 2px;
                ">
            Hiện có: 0 ₫
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Số tiền nạp thêm (₫)</label>
          <input type="text" inputmode="numeric" class="amount-hero-input" id="depositAmountInput" placeholder="500.000"
            required style="color: var(--income)" />
          <div class="quick-chips-strip" data-target-input="depositAmountInput">
            <button type="button" class="quick-chip-btn" data-quick-amt="100000">100k</button>
            <button type="button" class="quick-chip-btn" data-quick-amt="500000">500k</button>
            <button type="button" class="quick-chip-btn" data-quick-amt="1000000">1Tr</button>
            <button type="button" class="quick-chip-btn" data-quick-amt="2000000">2Tr</button>
            <button type="button" class="quick-chip-btn" data-quick-amt="5000000">5Tr</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Trích từ Ví tài khoản</label>
          <select class="form-input" id="depositWalletSelect" style="font-weight: 700"></select>
        </div>

        <div class="swipe-container compact" id="swipeDepositSavingsConfirm" data-no-sheet-drag="true" style="margin-top: 10px">
          <div class="swipe-track-fill"></div>
          <div class="swipe-text">Trượt sang phải để nạp tiết kiệm</div>
          <div class="swipe-thumb">
            <i data-lucide="arrow-right" style="width: 18px; height: 18px"></i>
          </div>
        </div>
      </form>
    </div>
  </div>
</div>

<!-- MODAL: THIẾT LẬP / ĐỔI MẬT KHẨU SỐ (PIN IPHONE) -->
<div class="modal-overlay" id="passcodeSettingsModal" style="align-items: center">
  <div class="editorial-card" style="
          width: 90%;
          max-width: 340px;
          padding: 22px 18px;
          text-align: center;
        ">
    <div style="
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: var(--primary-light);
            color: var(--primary);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 10px;
          ">
      <i data-lucide="key-round" style="width: 24px; height: 24px"></i>
    </div>
    <h3 style="font-size: 1.05rem; font-weight: 800; margin-bottom: 3px" id="passcodeSetupTitle">
      Thiết lập mã PIN
    </h3>
    <p style="
            font-size: 0.74rem;
            color: var(--text-secondary);
            margin-bottom: 12px;
          " id="passcodeSetupDesc">
      Nhập 4 chữ số mã PIN mới
    </p>

    <!-- 4 PIN setup indicator dots -->
    <div class="passcode-dots-row" id="passcodeSetupDots"
      style="justify-content: center; margin: 12px 0 16px; gap: 14px">
      <div class="passcode-dot"></div>
      <div class="passcode-dot"></div>
      <div class="passcode-dot"></div>
      <div class="passcode-dot"></div>
    </div>

    <div id="passcodeSetupErrorMsg" style="
            min-height: 18px;
            font-size: 0.72rem;
            font-weight: 700;
            color: var(--expense);
            margin-bottom: 8px;
          "></div>

    <!-- 3x4 mini keypad for setup -->
    <div style="
            display: grid;
            grid-template-columns: repeat(3, 58px);
            gap: 12px;
            justify-content: center;
            margin-bottom: 8px;
          " id="passcodeSetupKeypad">
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('1')">
        <span class="passcode-key-num" style="font-size: 1.35rem">1</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('2')">
        <span class="passcode-key-num" style="font-size: 1.35rem">2</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('3')">
        <span class="passcode-key-num" style="font-size: 1.35rem">3</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('4')">
        <span class="passcode-key-num" style="font-size: 1.35rem">4</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('5')">
        <span class="passcode-key-num" style="font-size: 1.35rem">5</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('6')">
        <span class="passcode-key-num" style="font-size: 1.35rem">6</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('7')">
        <span class="passcode-key-num" style="font-size: 1.35rem">7</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('8')">
        <span class="passcode-key-num" style="font-size: 1.35rem">8</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('9')">
        <span class="passcode-key-num" style="font-size: 1.35rem">9</span>
      </button>
      <button type="button" class="passcode-key" style="
              width: 58px;
              height: 58px;
              border: none;
              background: transparent;
              box-shadow: none;
            " onclick="closePasscodeSettingsModal()">
        <span style="
                font-size: 0.8rem;
                font-weight: 700;
                color: var(--text-secondary);
              ">Hủy</span>
      </button>
      <button type="button" class="passcode-key" style="width: 58px; height: 58px" onclick="onPasscodeSetupKey('0')">
        <span class="passcode-key-num" style="font-size: 1.35rem">0</span>
      </button>
      <button type="button" class="passcode-key" style="
              width: 58px;
              height: 58px;
              border: none;
              background: transparent;
              box-shadow: none;
            " onclick="onPasscodeSetupKey('back')">
        <i data-lucide="delete" style="width: 22px; height: 22px; color: var(--text-secondary)"></i>
      </button>
    </div>
  </div>
</div>

<!-- MODAL: SPOTLIGHT SEARCH & QUICK HUB (STANDARD SYSTEM BOTTOM SHEET) -->
<div class="modal-overlay" id="globalSearchModal">
  <div class="bottom-sheet spotlight-sheet" data-sheet-detent="mid" style="max-height: 92vh">
    <div class="sheet-handle-bar" title="Kéo lên hoặc xuống"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 7px">
        <i data-lucide="search" style="width: 17px; height: 17px; color: var(--primary)"></i>
        <span>Tìm kiếm &amp; Truy cập nhanh</span>
      </div>
      <button type="button" class="btn-icon-subtle" id="closeGlobalSearchBtn" data-modal-close="globalSearchModal"
        title="Đóng">
        <i data-lucide="x" style="width: 17px; height: 17px"></i>
      </button>
    </div>
    <div class="sheet-body spotlight-body">
      <div class="form-group" style="margin-bottom: 12px">
        <div class="input-icon-wrap" style="position: relative">
          <i data-lucide="search"></i>
          <input type="text" class="form-input" id="globalSearchInput"
            placeholder="Tìm giao dịch, danh mục, địa điểm, số tiền..." autocomplete="off"
            style="padding-right: 34px" />
          <button type="button" id="clearGlobalSearchBtn" style="
                  display: none;
                  position: absolute;
                  right: 8px;
                  top: 50%;
                  transform: translateY(-50%);
                  background: none;
                  border: none;
                  color: var(--text-muted);
                  cursor: pointer;
                  padding: 4px;
                " aria-label="Xóa từ khóa" title="Xóa từ khóa">
            <i data-lucide="x-circle" style="width: 16px; height: 16px"></i>
          </button>
        </div>
      </div>
      <div class="form-label" style="margin-bottom: 7px">Truy cập nhanh</div>
      <div class="spotlight-hub-grid" id="spotlightHubGrid">
        <button type="button" class="spotlight-hub-tile" data-jump="work">
          <i data-lucide="briefcase" style="width: 16px; height: 16px; color: var(--work)"></i>
          <span>Đi làm</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="calendar">
          <i data-lucide="calendar" style="width: 16px; height: 16px; color: var(--primary)"></i>
          <span>Lịch</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="budgets">
          <i data-lucide="target" style="width: 16px; height: 16px; color: var(--income)"></i>
          <span>Ngân sách</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="recurring">
          <i data-lucide="repeat" style="width: 16px; height: 16px; color: var(--accent)"></i>
          <span>Định kỳ</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="categories">
          <i data-lucide="tag" style="width: 16px; height: 16px; color: var(--primary)"></i>
          <span>Danh mục</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="journal">
          <i data-lucide="book-open" style="width: 16px; height: 16px; color: var(--mint)"></i>
          <span>Nhật ký</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="savings">
          <i data-lucide="piggy-bank" style="width: 16px; height: 16px; color: var(--income)"></i>
          <span>Tiết kiệm</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="map">
          <i data-lucide="map-pin" style="width: 16px; height: 16px; color: var(--expense)"></i>
          <span>Bản đồ</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="loans">
          <i data-lucide="hand-coins" style="width: 16px; height: 16px; color: #d97706"></i>
          <span>Cho vay</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="driver">
          <i data-lucide="bike" style="width: 16px; height: 16px; color: #16a34a"></i>
          <span>Chạy xe</span>
        </button>
        <button type="button" class="spotlight-hub-tile" data-jump="installments">
          <i data-lucide="credit-card" style="width: 16px; height: 16px; color: #7c3aed"></i>
          <span>Trả góp</span>
        </button>
      </div>
      <div class="form-label" style="margin-bottom: 7px; margin-top: 4px" id="spotlightResultsHeading">Giao dịch gần đây
      </div>
      <div class="spotlight-results" id="globalSearchResults"></div>
    </div>
  </div>
</div>

<!-- MODAL: TRUNG TÂM THÔNG BÁO THÔNG MINH -->
<div class="modal-overlay" id="notificationCenterModal">
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 92vh">
    <div class="sheet-handle-bar" title="Kéo lên hoặc xuống"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 8px">
        <i data-lucide="bell" style="width: 17px; height: 17px; color: var(--primary)"></i>
        <span>Trung tâm thông báo</span>
        <span class="tx-badge" id="notifUnreadHeaderPill" style="font-size: 0.68rem">0 mới</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px">
        <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="markAllNotificationsRead()"
          style="height: 30px; padding: 0 10px; font-size: 0.72rem" title="Đánh dấu đã đọc hết">
          Đã đọc hết
        </button>
        <button type="button" class="btn-icon-subtle" id="closeNotificationCenterBtn"
          data-modal-close="notificationCenterModal" title="Đóng">
          <i data-lucide="x" style="width: 17px; height: 17px"></i>
        </button>
      </div>
    </div>
    <div class="sheet-body" style="padding-bottom: 24px">
      <div style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 8px;
              margin-bottom: 12px;
            ">
        <span style="font-size: 0.72rem; color: var(--text-secondary)">
          Nhắc Trả góp, Cho vay, Định kỳ &amp; Ngân sách
        </span>
        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="sendTestSystemNotification()"
            style="height: 28px; padding: 0 9px; font-size: 0.7rem; display: inline-flex; align-items: center; gap: 4px;">
            <i data-lucide="bell-ring" style="width: 12px; height: 12px; color: var(--primary)"></i>
            Thử báo
          </button>
          <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="exportRecurringIcsCalendar()"
            style="height: 28px; padding: 0 9px; font-size: 0.7rem; display: inline-flex; align-items: center; gap: 4px;">
            <i data-lucide="calendar-plus" style="width: 12px; height: 12px; color: var(--primary)"></i>
            Xuất .ics
          </button>
        </div>
      </div>
      <div id="notifBillsTimelineWrap" class="notif-bills-timeline-wrap" style="display: none"></div>
      <div id="notificationCenterList"></div>
    </div>
  </div>
</div>

<!-- MODAL: MẬT KHẨU MÃ HÓA SAO LƯU AES-256 -->
<div class="modal-overlay" id="backupPasswordModal" style="align-items: center">
  <div class="editorial-card" style="width: 90%; max-width: 360px; padding: 20px 18px">
    <div style="
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 10px;
          ">
      <div style="
              width: 40px;
              height: 40px;
              border-radius: 12px;
              background: var(--primary-light);
              color: var(--primary);
              display: flex;
              align-items: center;
              justify-content: center;
              flex-shrink: 0;
            ">
        <i data-lucide="shield-check" style="width: 20px; height: 20px"></i>
      </div>
      <div>
        <div id="backupPasswordTitle" style="font-size: 0.94rem; font-weight: 800">
          Mật khẩu sao lưu AES-256
        </div>
        <div id="backupPasswordDesc" style="font-size: 0.72rem; color: var(--text-secondary)">
          Nhập mật khẩu để mã hóa hoặc giải mã dữ liệu.
        </div>
      </div>
    </div>
    <div class="form-group" style="margin-bottom: 14px">
      <input type="password" class="form-input" id="backupPasswordInput"
        placeholder="Nhập mật khẩu bảo mật..." autocomplete="off" />
    </div>
    <div class="swipe-container compact dual-swipe-container" id="swipeBackupPwdDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
      <div class="dual-swipe-fill-left"></div>
      <div class="dual-swipe-fill-right"></div>
      <div class="dual-swipe-labels">
        <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
        <span class="dual-swipe-lbl right"><span data-dual-text>Xác nhận</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
      </div>
      <div class="dual-swipe-status"></div>
      <div class="swipe-thumb dual-swipe-thumb">
        <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: NHẬP HÀNG LOẠT TỪ SMS NGÂN HÀNG / CSV -->
<div class="modal-overlay" id="bankImportModal">
  <div class="bottom-sheet" data-sheet-detent="mid">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div style="display: flex; align-items: center; gap: 10px">
        <div
          style="
            width: 34px;
            height: 34px;
            border-radius: 10px;
            background: var(--primary-light);
            color: var(--primary);
            display: flex;
            align-items: center;
            justify-content: center;
          "
        >
          <i data-lucide="file-down" style="width: 17px; height: 17px"></i>
        </div>
        <div>
          <h2 class="sheet-title">Nhập SMS Ngân hàng & CSV</h2>
          <p style="font-size: 0.7rem; color: var(--text-secondary)">
            Nhận diện offline VCB, TCB, MB, ACB, MoMo hoặc bảng sao kê CSV
          </p>
        </div>
      </div>
      <button type="button" class="sheet-close-btn" onclick="closeBankImportModal()">
        <i data-lucide="x" style="width: 16px; height: 16px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding: 12px 16px 20px">
      <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 8px; flex-wrap: wrap">
        <select class="form-input" id="bankImportWalletSelect" style="flex: 1; min-width: 140px; height: 36px; font-size: 0.76rem; padding: 0 10px"></select>
        <label class="btn-cta-secondary" style="height: 36px; padding: 0 12px; font-size: 0.74rem; cursor: pointer">
          <i data-lucide="file-spreadsheet" style="width: 14px; height: 14px"></i>
          <span>Chọn CSV</span>
          <input type="file" id="bankImportCsvFileInput" accept=".csv,.txt" style="display: none" onchange="handleBankCsvFileSelected(this.files[0])" />
        </label>
        <button type="button" class="btn-cta-secondary" style="height: 36px; padding: 0 10px; font-size: 0.72rem" onclick="loadSampleBankSmsDemo()">
          Thử mẫu
        </button>
      </div>
      <textarea
        id="bankImportRawInput"
        class="form-input"
        rows="4"
        oninput="previewBankImportLines()"
        placeholder="Dán tin nhắn SMS hoặc mỗi dòng 1 giao dịch&#10;VD: VCB: TK 0123 -45,000 VND ND: Highlands Coffee&#10;Hoặc CSV: Ngày,Nội dung,Số tiền"
        style="width: 100%; font-size: 0.74rem; padding: 9px 11px; resize: vertical; line-height: 1.4; margin-bottom: 10px"
      ></textarea>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px">
        <span style="font-size: 0.72rem; font-weight: 800; color: var(--text-primary)">Xem trước giao dịch</span>
        <span id="bankImportCountBadge" style="font-size: 0.68rem; font-weight: 700; color: var(--primary)">Chưa có dòng</span>
      </div>
      <div id="bankImportPreviewList" style="max-height: 210px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px"></div>
      <div class="swipe-container compact dual-swipe-container" id="swipeBankImportDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
        <div class="dual-swipe-fill-left"></div>
        <div class="dual-swipe-fill-right"></div>
        <div class="dual-swipe-labels">
          <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
          <span class="dual-swipe-lbl right"><span data-dual-text>Nhập giao dịch</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
        </div>
        <div class="dual-swipe-status"></div>
        <div class="swipe-thumb dual-swipe-thumb">
          <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: LƯU ĐỊA ĐIỂM QUEN THUỘC TRÊN BẢN ĐỒ -->
<div class="modal-overlay" id="savedPlaceModal">
  <div class="bottom-sheet" data-sheet-detent="mid">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div style="display: flex; align-items: center; gap: 10px">
        <div
          style="
            width: 34px;
            height: 34px;
            border-radius: 10px;
            background: rgba(245, 158, 11, 0.14);
            color: #d97706;
            display: flex;
            align-items: center;
            justify-content: center;
          "
        >
          <i data-lucide="bookmark-plus" style="width: 17px; height: 17px"></i>
        </div>
        <div>
          <h2 class="sheet-title">Lưu địa điểm quen thuộc</h2>
          <p style="font-size: 0.7rem; color: var(--text-secondary)">
            Tự gợi ý danh mục khi bạn đứng trong bán kính 120m
          </p>
        </div>
      </div>
      <button type="button" class="sheet-close-btn" onclick="closeSavedPlaceModal()">
        <i data-lucide="x" style="width: 16px; height: 16px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding: 12px 16px 20px">
      <input type="hidden" id="savedPlaceLat" />
      <input type="hidden" id="savedPlaceLng" />
      <input type="hidden" id="savedPlaceAddress" />
      <div class="form-group">
        <label class="form-label">Tên gợi nhớ (VD: Nhà, Công ty, Quán quen)</label>
        <input type="text" class="form-input" id="savedPlaceNameInput" placeholder="VD: Công ty, Cafe Sáng..." />
      </div>
      <div class="form-group">
        <label class="form-label">Danh mục tự động chọn khi đến đây</label>
        <select class="form-input" id="savedPlaceCatSelect"></select>
      </div>
      <div class="surface-inset-box" style="padding: 8px 12px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center">
        <span style="font-size: 0.76rem; font-weight: 700; color: var(--work)">Thuộc chi phí Đi làm (Work)</span>
        <label class="switch" style="transform: scale(0.85)">
          <input type="checkbox" id="savedPlaceIsWorkToggle" />
          <span class="slider"></span>
        </label>
      </div>
      <div id="savedPlaceCoordsLabel" style="font-size: 0.68rem; color: var(--text-secondary); margin-bottom: 12px"></div>
      <div class="swipe-container compact dual-swipe-container" id="swipeSavedPlaceDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
        <div class="dual-swipe-fill-left"></div>
        <div class="dual-swipe-fill-right"></div>
        <div class="dual-swipe-labels">
          <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
          <span class="dual-swipe-lbl right"><span data-dual-text>Lưu địa điểm</span><i data-lucide="bookmark-check" style="width:13px;height:13px"></i></span>
        </div>
        <div class="dual-swipe-status"></div>
        <div class="swipe-thumb dual-swipe-thumb">
          <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: FINMASTER WRAPPED & SPENDING STREAK -->
<div class="modal-overlay" id="monthlyWrappedModal">
  <div class="bottom-sheet" data-sheet-detent="mid">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div style="display: flex; align-items: center; gap: 10px">
        <div style="width: 34px; height: 34px; border-radius: 10px; background: rgba(245, 158, 11, 0.16); color: #f59e0b; display: flex; align-items: center; justify-content: center">
          <i data-lucide="sparkles" style="width: 17px; height: 17px"></i>
        </div>
        <div>
          <h2 class="sheet-title" id="wrappedMonthTitle">FinMaster Wrapped</h2>
          <p style="font-size: 0.7rem; color: var(--text-secondary)">Tổng kết tài chính cá nhân &amp; chuỗi ghi chép</p>
        </div>
      </div>
      <button type="button" class="sheet-close-btn" onclick="closeModalSmooth('monthlyWrappedModal')">
        <i data-lucide="x" style="width: 16px; height: 16px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding: 12px 16px 20px">
      <div class="wrapped-hero-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px">
          <span style="font-size: 0.68rem; font-weight: 800; letter-spacing: 0.05em; opacity: 0.8; text-transform: uppercase">Dòng tiền ròng tháng</span>
          <span id="wrappedSaveRatePill" class="tx-badge" style="background: rgba(255,255,255,0.18); color: #fff; font-weight: 800">0%</span>
        </div>
        <div id="wrappedNetValue" style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em">+0 ₫</div>
        <div id="wrappedInOutVal" style="font-size: 0.72rem; opacity: 0.85; margin-top: 3px">+0 ₫ / -0 ₫</div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr; gap: 8px; margin: 12px 0 14px">
        <div class="wrapped-stat-row">
          <span style="color: var(--text-secondary)">🔥 Chuỗi ngày ghi chép</span>
          <strong id="wrappedStreakVal" style="color: var(--primary)">0 ngày liên tiếp</strong>
        </div>
        <div class="wrapped-stat-row">
          <span style="color: var(--text-secondary)">🏆 Nhóm chi nhiều nhất</span>
          <strong id="wrappedTopCatVal">Chưa có</strong>
        </div>
        <div class="wrapped-stat-row">
          <span style="color: var(--text-secondary)">📍 Địa điểm ghé nhiều nhất</span>
          <strong id="wrappedTopPlaceVal">Chưa ghi GPS</strong>
        </div>
      </div>

      <div class="swipe-container compact dual-swipe-container" id="swipeWrappedCardDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
        <div class="dual-swipe-fill-left"></div>
        <div class="dual-swipe-fill-right"></div>
        <div class="dual-swipe-labels">
          <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Đóng</span></span>
          <span class="dual-swipe-lbl right"><span data-dual-text>Lưu ảnh PNG</span><i data-lucide="image-down" style="width:13px;height:13px"></i></span>
        </div>
        <div class="dual-swipe-status"></div>
        <div class="swipe-thumb dual-swipe-thumb">
          <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: CHẾ ĐỘ KHÔI PHỤC SAO LƯU (GỘP THÔNG MINH HOẶC GHI ĐÈ TOÀN BỘ) -->
<div class="modal-overlay" id="backupRestoreModeModal">
  <div class="bottom-sheet" data-sheet-detent="mid">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div style="display: flex; align-items: center; gap: 10px">
        <div style="width: 34px; height: 34px; border-radius: 10px; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center">
          <i data-lucide="git-merge" style="width: 17px; height: 17px"></i>
        </div>
        <div>
          <h2 class="sheet-title">Khôi phục dữ liệu sao lưu</h2>
          <p id="restoreModeSummaryText" style="font-size: 0.7rem; color: var(--text-secondary)">Chọn Gộp dữ liệu thiếu hoặc Ghi đè toàn bộ</p>
        </div>
      </div>
      <button type="button" class="sheet-close-btn" onclick="closeModalSmooth('backupRestoreModeModal')">
        <i data-lucide="x" style="width: 16px; height: 16px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding: 12px 16px 20px">
      <div class="surface-inset-box" style="padding: 10px 12px; margin-bottom: 14px; font-size: 0.75rem; line-height: 1.45; color: var(--text-secondary)">
        <div>• <strong style="color: var(--primary)">Kéo sang trái (Gộp):</strong> Giữ nguyên giao dịch hiện tại trên máy và chỉ bổ sung giao dịch/mục còn thiếu từ tệp sao lưu.</div>
        <div style="margin-top: 6px">• <strong style="color: var(--expense)">Kéo sang phải (Ghi đè):</strong> Xóa trắng và thay thế 100% bằng bản sao lưu.</div>
      </div>
      <div class="swipe-container compact dual-swipe-container" id="swipeRestoreModeDual" data-left-tone="primary" data-right-tone="danger" data-no-sheet-drag="true">
        <div class="dual-swipe-fill-left"></div>
        <div class="dual-swipe-fill-right"></div>
        <div class="dual-swipe-labels">
          <span class="dual-swipe-lbl left"><i data-lucide="git-merge" style="width:13px;height:13px"></i><span data-dual-text>Gộp thông minh</span></span>
          <span class="dual-swipe-lbl right"><span data-dual-text>Ghi đè tất cả</span><i data-lucide="refresh-ccw" style="width:13px;height:13px"></i></span>
        </div>
        <div class="dual-swipe-status"></div>
        <div class="swipe-thumb dual-swipe-thumb">
          <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: THÙNG RÁC KHÔI PHỤC 30 NGÀY -->
<div class="modal-overlay" id="trashBinModal">
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 85vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display:flex;align-items:center;gap:6px;">
        <i data-lucide="trash-2" style="width:16px;height:16px;color:var(--expense)"></i>
        <span>Thùng rác (Lưu 30 ngày)</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="clearAllTrashItems()" style="height:28px;padding:0 10px;font-size:0.7rem;">Dọn sạch</button>
        <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('trashBinModal')">
          <i data-lucide="x" style="width:17px;height:17px"></i>
        </button>
      </div>
    </div>
    <div class="sheet-body" id="trashBinListContainer" style="padding-bottom:24px;display:flex;flex-direction:column;gap:8px;"></div>
  </div>
</div>

<!-- MODAL: CHIA LƯƠNG 50/30/20 HOẶC 6 HŨ JARS -->
<div class="modal-overlay" id="salaryAllocatorModal">
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 85vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title">Phân bổ Lương &amp; Ngân sách tự động</div>
      <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('salaryAllocatorModal')">
        <i data-lucide="x" style="width:17px;height:17px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding-bottom:24px;">
      <div class="form-group">
        <label class="form-label">Tổng thu nhập / Ngân sách tháng (VNĐ)</label>
        <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="salaryAllocAmountInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateSalaryAllocPreview()" />
      </div>
      <div class="form-group">
        <label class="form-label">Mô hình chia quỹ</label>
        <select class="form-input" id="salaryAllocModeSelect" onchange="updateSalaryAllocPreview()">
          <option value="50_30_20">Quy tắc 50 / 30 / 20 (Phổ biến)</option>
          <option value="6_jars">6 Hũ Tài Chính (JARS)</option>
        </select>
      </div>
      <div class="surface-inset-box" id="salaryAllocPreviewBox" style="margin-bottom:14px;"></div>
      <button type="button" class="btn-cta-primary" style="width:100%;height:44px;border-radius:14px;" onclick="applySalaryAllocationToBudget()">Áp dụng hạn mức tháng này</button>
    </div>
  </div>
</div>

<!-- THANH SỬA BỐ CỤC TOÀN CỤC KIỂU IOS 18 (SỬA · XONG + POPOVER + VÒNG TRÒN 3S) -->
<div id="overviewIosEditBanner" class="ios-edit-banner" style="display: none">
  <button type="button" class="ios-corner-glass-pill" id="iosBannerEditMenuBtn" onclick="toggleIosEditPopover()">
    <span>Sửa</span>
  </button>
  <button type="button" class="ios-corner-glass-pill primary" id="iosBannerDoneBtn" onclick="setIosScreenEditMode(false)">
    <span>Xong</span>
  </button>
</div>

<div id="iosEditPopoverMenu" class="ios-edit-popover" style="display: none">
  <button type="button" class="ios-popover-item" onclick="closeIosEditPopover(); openScreenCustomizeModal();">
    <i data-lucide="plus-circle" style="width:16px;height:16px"></i>
    <span>Thêm tiện ích · Ẩn/Hiện</span>
  </button>
  <button type="button" class="ios-popover-item" onclick="closeIosEditPopover(); autoArrangeActiveScreenLayout('smart');">
    <i data-lucide="wand-sparkles" style="width:16px;height:16px"></i>
    <span>Tự xếp gọn bố cục</span>
  </button>
  <button type="button" class="ios-popover-item" onclick="closeIosEditPopover(); autoArrangeActiveScreenLayout('iphone-mix');">
    <i data-lucide="layout-grid" style="width:16px;height:16px"></i>
    <span>Sửa · Vuông &amp; Chữ nhật</span>
  </button>
  <button type="button" class="ios-popover-item danger" onclick="closeIosEditPopover(); resetActiveScreenCustomization();">
    <i data-lucide="rotate-ccw" style="width:16px;height:16px"></i>
    <span>Khôi phục trang mặc định</span>
  </button>
</div>

<div id="overviewHoldRing" class="overview-hold-ring" aria-hidden="true">
  <div class="overview-hold-ring-pill">
    <svg viewBox="0 0 36 36" class="overview-hold-svg">
      <circle class="hold-track" cx="18" cy="18" r="15"></circle>
      <circle class="hold-fill" id="overviewHoldRingCircle" cx="18" cy="18" r="15"></circle>
    </svg>
    <span id="overviewHoldRingText">Giữ im ~3s để Tùy chỉnh...</span>
  </div>
</div>

<div id="pixelPalSpeechBubble" class="pixel-pal-speech-bubble" role="dialog" aria-label="Lời nhắn từ linh thú"></div>

<!-- MODAL: TÙY CHỈNH BỐ CỤC KIỂU IPHONE (ÁP DỤNG MỌI TRANG) -->
<div class="modal-overlay" id="overviewCustomizeModal">
  <div class="bottom-sheet" data-sheet-detent="tall" style="max-height: 86vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header ios-sheet-header">
      <div style="display:flex;align-items:center;gap:8px;min-width:0;">
        <div class="ios-sheet-hdr-icon">
          <i data-lucide="sliders-horizontal" style="width:15px;height:15px"></i>
        </div>
        <div style="min-width:0;">
          <h2 class="sheet-title" id="overviewCustomizeModalTitle" style="font-size:0.92rem;margin:0;">Tùy chỉnh Trang chủ</h2>
          <p id="overviewCustomizeModalSub" style="font-size:0.65rem;color:var(--text-muted);margin:1px 0 0;">Giữ im ~3s ở bất kỳ trang nào · Kéo ⋮⋮ đổi vị trí</p>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
        <button type="button" class="ios-hdr-reset-btn" id="customizeModalResetBtn" onclick="resetActiveScreenCustomization()">Mặc định</button>
        <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('overviewCustomizeModal')">
          <i data-lucide="x" style="width:16px;height:16px"></i>
        </button>
      </div>
    </div>
    <div class="sheet-body" id="overviewCustomizeModalBody" style="padding:10px 14px 22px;"></div>
  </div>
</div>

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
    <div class="sheet-body" style="padding-bottom: 14px">
      <input type="hidden" id="loanFormId" />

      <div class="segmented-control has-glider" id="loanDirSegmented" style="margin-bottom:10px;">
        <button type="button" class="segment-btn active" id="loanDirLendBtn" onclick="setLoanFormDirection('lend')">Tôi cho vay (Thu)</button>
        <button type="button" class="segment-btn" id="loanDirBorrowBtn" onclick="setLoanFormDirection('borrow')">Tôi đi vay (Trả)</button>
      </div>

      <div class="quick-chips-strip" id="loanRecentPeopleChips" style="margin-bottom:8px;display:none;"></div>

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
        <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="loanAmountInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); if(typeof updateLoanFormPreview === 'function') updateLoanFormPreview();" />
        <div class="quick-chips-strip" data-target-input="loanAmountInput" style="margin-top:6px">
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="500000" onclick="setTimeout(()=>window.updateLoanFormPreview?.(),0)">500k</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="1000000" onclick="setTimeout(()=>window.updateLoanFormPreview?.(),0)">1 Tr</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="2000000" onclick="setTimeout(()=>window.updateLoanFormPreview?.(),0)">2 Tr</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="5000000" onclick="setTimeout(()=>window.updateLoanFormPreview?.(),0)">5 Tr</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px;margin-bottom:10px;">
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Kiểu tính lãi</label>
          <select class="form-input" id="loanInterestModeSelect" onchange="toggleLoanInstallmentRow(); if(typeof updateLoanFormPreview === 'function') updateLoanFormPreview();">
            <option value="none">Không lãi</option>
            <option value="monthly_pct">Lãi % / tháng</option>
            <option value="installment">Trả góp theo kỳ</option>
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Lãi (%/tháng)</label>
          <input type="number" step="0.1" min="0" class="form-input" id="loanRateInput" value="0" oninput="if(typeof updateLoanFormPreview === 'function') updateLoanFormPreview();" />
        </div>
        <div class="form-group" id="loanInstallmentCol" style="margin-bottom:0;opacity:0.55">
          <label class="form-label">Số kỳ</label>
          <input type="number" min="1" max="60" class="form-input" id="loanInstallmentsInput" value="1" oninput="if(typeof updateLoanFormPreview === 'function') updateLoanFormPreview();" />
        </div>
      </div>

      <div class="surface-inset-box installment-inset-box" id="loanFormPreviewBox" style="padding:9px 12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;">
        <span>Dự kiến tổng thu/trả:</span>
        <strong style="color:var(--primary)">0 ₫</strong>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;">
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Ngày phát sinh</label>
          <input type="date" class="form-input" id="loanStartDateInput" />
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Hạn trả dự kiến</label>
          <input type="date" class="form-input" id="loanDueDateInput" />
        </div>
      </div>

      <div class="quick-chips-strip" id="loanQuickDueChips" style="margin-bottom:10px;">
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanFormDueOffset(7)">+7 ngày</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanFormDueOffset(15)">+15 ngày</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanFormDueOffset(30)">+1 tháng</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanFormDueOffset(90)">+3 tháng</button>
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

      <div class="form-group" style="margin-bottom:4px">
        <label class="form-label">Ghi chú / Tài sản đảm bảo</label>
        <input type="text" class="form-input" id="loanNoteInput" placeholder="Vd: Vay xoay vốn, hẹn cuối tháng trả..." />
      </div>
    </div>
    <div class="sheet-sticky-footer">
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
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height: 86vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" id="loanRepayTitle">Thu hồi / Trả nợ từng phần</div>
      <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('loanRepayModal')">
        <i data-lucide="x" style="width:18px;height:18px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding-bottom: 14px">
      <input type="hidden" id="loanRepayTargetId" />
      <div class="surface-inset-box" id="loanRepaySummaryBox" style="margin-bottom:10px;font-size:0.78rem"></div>

      <div class="form-group">
        <label class="form-label">Số tiền đợt này (VNĐ)</label>
        <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="loanRepayAmountInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
        <div class="quick-chips-strip" id="loanRepayQuickFracChips" style="margin-top:6px;">
          <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanRepayPct(25)">25%</button>
          <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanRepayPct(50)">50%</button>
          <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanRepayPct(75)">75%</button>
          <button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanRepayPct(100)">Trả hết 100%</button>
        </div>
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

      <div class="form-group" style="margin-bottom:4px">
        <label class="form-label">Ghi chú đợt trả</label>
        <input type="text" class="form-input" id="loanRepayNoteInput" placeholder="Vd: Trả đợt 1 qua chuyển khoản..." />
      </div>
    </div>
    <div class="sheet-sticky-footer">
      <div class="swipe-container compact" id="swipeLoanRepayConfirm" data-no-sheet-drag="true">
        <div class="swipe-track-fill"></div>
        <div class="swipe-text">Trượt sang phải để xác nhận thu/trả</div>
        <div class="swipe-thumb"><i data-lucide="check" style="width:18px;height:18px"></i></div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: GHI NHANH 1 CUỐC XE / ĐƠN HÀNG -->
<div class="modal-overlay" id="driverTripModal">
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height:92vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title">+ Ghi cuốc xe / đơn hàng</div>
      <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('driverTripModal')">
        <i data-lucide="x" style="width:18px;height:18px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding-bottom:14px">
      <div class="form-label">Chọn hãng xe / nền tảng</div>
      <div class="driver-platform-picker" id="driverTripPlatformPicker">
        <button type="button" class="dpp-chip active" data-plat="grab" data-comm="27.2" onclick="selectDriverTripPlatform(this)">Grab</button>
        <button type="button" class="dpp-chip" data-plat="be" data-comm="25" onclick="selectDriverTripPlatform(this)">Be</button>
        <button type="button" class="dpp-chip" data-plat="xanhsm" data-comm="25" onclick="selectDriverTripPlatform(this)">Xanh SM</button>
        <button type="button" class="dpp-chip" data-plat="shopeefood" data-comm="20" onclick="selectDriverTripPlatform(this)">ShopeeFood</button>
        <button type="button" class="dpp-chip" data-plat="ahamove" data-comm="20" onclick="selectDriverTripPlatform(this)">Ahamove</button>
        <button type="button" class="dpp-chip" data-plat="outside" data-comm="0" onclick="selectDriverTripPlatform(this)">Khách ngoài</button>
      </div>

      <div class="form-group">
        <label class="form-label">Giá cước thu khách (VNĐ)</label>
        <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="driverTripFareInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateDriverTripNetPreview()" />
        <div class="quick-chips-strip" data-target-input="driverTripFareInput" style="margin-top:6px">
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="25000" onclick="setTimeout(()=>window.updateDriverTripNetPreview?.(),0)">25k</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="40000" onclick="setTimeout(()=>window.updateDriverTripNetPreview?.(),0)">40k</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="65000" onclick="setTimeout(()=>window.updateDriverTripNetPreview?.(),0)">65k</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="100000" onclick="setTimeout(()=>window.updateDriverTripNetPreview?.(),0)">100k</button>
          <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="150000" onclick="setTimeout(()=>window.updateDriverTripNetPreview?.(),0)">150k</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:8px;">
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Chiết khấu (%)</label>
          <input type="number" step="0.1" min="0" max="50" class="form-input" id="driverTripCommInput" value="27.2" oninput="updateDriverTripNetPreview()" />
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Tiền Tip (+)</label>
          <input type="text" inputmode="numeric" class="form-input" id="driverTripTipInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateDriverTripNetPreview()" />
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">KM cuốc</label>
          <input type="number" step="0.1" min="0" class="form-input" id="driverTripKmInput" value="0" />
        </div>
      </div>

      <div class="quick-chips-strip" style="margin-bottom:10px;">
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyDriverQuickTip(10000)">Tip +10k</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyDriverQuickTip(20000)">Tip +20k</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyDriverQuickTip(50000)">Tip +50k</button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Thanh toán</label>
          <select class="form-input" id="driverTripPaySelect">
            <option value="cash">Tiền mặt cầm tay</option>
            <option value="app">Ví App / Thẻ</option>
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Ứng trước COD/Quán</label>
          <input type="text" inputmode="numeric" class="form-input" id="driverTripCodInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
        </div>
      </div>

      <div class="surface-inset-box installment-inset-box" id="driverTripNetPreview" style="margin-bottom:4px;font-size:0.78rem;display:flex;justify-content:space-between;align-items:center;">
        <span>Thực nhận cuốc này:</span>
        <strong style="color:var(--income)">+0 ₫</strong>
      </div>
    </div>
    <div class="sheet-sticky-footer">
      <div class="swipe-container compact" id="swipeDriverTripConfirm" data-no-sheet-drag="true">
        <div class="swipe-track-fill"></div>
        <div class="swipe-text">Trượt sang phải để ghi cuốc</div>
        <div class="swipe-thumb"><i data-lucide="arrow-right" style="width:18px;height:18px"></i></div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: CHỐT CA & HẠCH TOÁN VÀO SỔ CHÍNH -->
<div class="modal-overlay" id="driverShiftCloseModal">
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height:88vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title">Chốt ca &amp; Ghi vào Sổ chính</div>
      <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('driverShiftCloseModal')">
        <i data-lucide="x" style="width:18px;height:18px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding-bottom:14px">
      <div class="surface-inset-box" id="driverCloseSummaryBox" style="margin-bottom:10px;font-size:0.78rem;"></div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">ODO cuối ca (km)</label>
          <input type="number" class="form-input" id="driverCloseOdoEndInput" placeholder="Vd: 25480" />
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Tiền xăng / sạc phát sinh</label>
          <input type="text" inputmode="numeric" class="form-input" id="driverCloseFuelInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
        </div>
      </div>

      <div class="form-group" style="margin-bottom:4px;">
        <label class="form-label">Chốt tiền lãi vào Ví chính</label>
        <select class="form-input" id="driverCloseTargetWallet"></select>
      </div>
    </div>
    <div class="sheet-sticky-footer">
      <div class="swipe-container compact" id="swipeDriverCloseConfirm" data-no-sheet-drag="true">
        <div class="swipe-track-fill"></div>
        <div class="swipe-text">Trượt sang phải để chốt ca</div>
        <div class="swipe-thumb"><i data-lucide="check" style="width:18px;height:18px"></i></div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL: THAO TÁC PHỤ TÀI XẾ (XĂNG / NẠP VÍ APP / THU COD / ODO) -->
<div class="modal-overlay" id="driverAuxModal">
  <div class="bottom-sheet" data-sheet-detent="mid" style="max-height:80vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" id="driverAuxTitle">Cập nhật</div>
      <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('driverAuxModal')">
        <i data-lucide="x" style="width:18px;height:18px"></i>
      </button>
    </div>
    <div class="sheet-body" style="padding-bottom:14px">
      <input type="hidden" id="driverAuxMode" />
      <div class="form-group" id="driverAuxPlatformRow" style="display:none">
        <label class="form-label">Chọn hãng xe</label>
        <select class="form-input" id="driverAuxPlatformSelect">
          <option value="grab">Grab</option>
          <option value="be">Be</option>
          <option value="xanhsm">Xanh SM</option>
          <option value="shopeefood">ShopeeFood</option>
          <option value="ahamove">Ahamove</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" id="driverAuxAmtLabel">Số tiền (VNĐ)</label>
        <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="driverAuxAmtInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
      </div>
      <div class="form-group" id="driverAuxNoteRow" style="margin-bottom:4px;">
        <label class="form-label">Ghi chú</label>
        <input type="text" class="form-input" id="driverAuxNoteInput" placeholder="Tuỳ chọn..." />
      </div>
    </div>
    <div class="sheet-sticky-footer">
      <button type="button" class="btn-cta-primary" style="width:100%;height:44px;border-radius:14px;" onclick="submitDriverAuxAction()">Xác nhận lưu</button>
    </div>
  </div>
</div>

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
    <div class="sheet-body" style="padding-bottom: 14px">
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

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;">
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Giá sản phẩm (₫)</label>
          <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="instPriceInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateInstallmentFormPreview();" style="font-size:1.05rem;height:42px;" />
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Trả trước (₫)</label>
          <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="instDownPayInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateInstallmentFormPreview();" style="font-size:1.05rem;height:42px;" />
        </div>
      </div>

      <div class="quick-chips-strip" id="instDownPctChips" style="margin-bottom:10px;">
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstDownPct(0)">Trả trước 0%</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstDownPct(20)">20%</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstDownPct(30)">30%</button>
        <button type="button" class="chip-btn quick-chip-btn" onclick="applyInstDownPct(50)">50%</button>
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

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px;">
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
    </div>
    <div class="sheet-sticky-footer">
      <div class="swipe-container compact" id="swipeInstallmentFormConfirm" data-no-sheet-drag="true">
        <div class="swipe-track-fill"></div>
        <div class="swipe-text">Trượt sang phải để lưu gói góp</div>
        <div class="swipe-thumb"><i data-lucide="arrow-right" style="width:18px;height:18px"></i></div>
      </div>
    </div>
  </div>
</div>`;
