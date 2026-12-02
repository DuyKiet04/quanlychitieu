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

    <!-- Sheet Footer: Live Match Counter & Apply Button -->
    <div style="
            padding: 12px 16px;
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-card);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-shrink: 0;
          ">
      <div style="font-size: 0.78rem; color: var(--text-secondary)">
        Kết quả:
        <b id="modalTxLiveMatchCount" style="color: var(--primary); font-size: 1rem">0</b>
        giao dịch
      </div>
      <button type="button" onclick="applyTxFilterForm()" style="
              flex: 1;
              max-width: 200px;
              height: 44px;
              border-radius: var(--radius-full);
              background: var(--primary);
              color: #fff;
              border: none;
              font-weight: 800;
              font-size: 0.88rem;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 6px;
              box-shadow: 0 4px 14px rgba(14, 56, 52, 0.25);
            ">
        <i data-lucide="check" style="width: 16px; height: 16px"></i>
        <span>Áp dụng lọc</span>
      </button>
    </div>
  </div>
</div>
<!-- MODAL: VIẾT NHẬT KÝ TÀI CHÍNH -->
<div class="modal-overlay" id="journalEntryModal">
  <div class="bottom-sheet" style="max-height: 90vh">
    <div class="sheet-handle-bar"></div>
    <div class="sheet-header">
      <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
        <i data-lucide="book-open" style="width: 18px; height: 18px; color: #9333ea"></i>
        <span id="journalModalTitle">Viết nhật ký chi tiêu</span>
      </div>
      <button class="btn-icon-subtle" onclick="closeJournalModal()">
        <i data-lucide="x" style="width: 18px; height: 18px"></i>
      </button>
    </div>
    <div class="sheet-body">
      <form id="journalEntryForm" onsubmit="
              event.preventDefault();
              saveJournalEntry();
            ">
        <input type="hidden" id="journalEntryId" />

        <!-- Ngày ghi chép -->
        <div class="form-group" style="width: 100%; box-sizing: border-box">
          <label class="form-label">Ngày ghi chép</label>
          <input type="date" class="form-input" id="journalEntryDate"
            style="width: 100%; min-width: 0; box-sizing: border-box" required />
        </div>

        <!-- Tâm trạng chi tiêu hôm nay -->
        <div class="form-group">
          <label class="form-label">Tâm trạng chi tiêu hôm nay</label>
          <div style="display: flex; gap: 6px; flex-wrap: wrap" id="journalModalMoodSelector">
            <button type="button" class="mood-chip-btn active" data-jmood="confident"
              onclick="selectJournalMood('confident')">
              🌟 Tự tin
            </button>
            <button type="button" class="mood-chip-btn" data-jmood="happy" onclick="selectJournalMood('happy')">
              😊 Hài lòng
            </button>
            <button type="button" class="mood-chip-btn" data-jmood="thinking" onclick="selectJournalMood('thinking')">
              🤔 Đắn đo
            </button>
            <button type="button" class="mood-chip-btn" data-jmood="overspent" onclick="selectJournalMood('overspent')">
              ⚠️ Hơi quá tay
            </button>
            <button type="button" class="mood-chip-btn" data-jmood="regret" onclick="selectJournalMood('regret')">
              😰 Tiếc nuối
            </button>
          </div>
          <input type="hidden" id="journalEntryMood" value="confident" />
        </div>

        <!-- Đánh giá mức độ kỷ luật tài chính (1-5 sao) -->
        <div class="form-group">
          <label class="form-label">Mức độ kỷ luật / Kiểm soát tài chính</label>
          <div style="display: flex; align-items: center; gap: 8px">
            <div id="journalStarSelector" style="
                    display: flex;
                    gap: 6px;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #f59e0b;
                  ">
              <span onclick="setJournalStars(1)">★</span>
              <span onclick="setJournalStars(2)">★</span>
              <span onclick="setJournalStars(3)">★</span>
              <span onclick="setJournalStars(4)">★</span>
              <span onclick="setJournalStars(5)">★</span>
            </div>
            <span id="journalStarsLabel" style="font-size: 0.82rem; font-weight: 800; color: #d97706">5/5 - Xuất
              sắc</span>
          </div>
          <input type="hidden" id="journalEntryRating" value="5" />
        </div>

        <!-- Tiêu đề & Ghi chép phản tư -->
        <div class="form-group">
          <label class="form-label">Tiêu đề nhật ký</label>
          <input type="text" class="form-input" id="journalEntrySubject"
            placeholder="Ví dụ: Một ngày kiểm soát tốt, Hạn chế ăn ngoài..." required style="font-weight: 700" />
        </div>

        <div class="form-group">
          <label class="form-label">Ghi chép & Bài học rút ra</label>
          <textarea class="form-input" id="journalEntryContent" rows="3"
            placeholder="Hôm nay bạn thấy thế nào về các khoản chi tiêu? Có khoản nào cảm thấy lãng phí hoặc đáng tự hào không?..."
            style="height: auto; padding: 10px 12px; resize: vertical"></textarea>
        </div>

        <!-- Ảnh đính kèm (Camera / Thư viện) -->
        <div class="form-group">
          <label class="form-label">Ảnh hóa đơn / Khoảnh khắc kỷ luật</label>
          <div style="display: flex; gap: 8px">
            <button type="button" class="btn-wizard-back" onclick="
                    document.getElementById('journalCameraInput').click()
                  " style="
                    flex: 1;
                    height: 38px;
                    font-size: 0.76rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                  ">
              <i data-lucide="camera" style="width: 15px; height: 15px; color: #9333ea"></i>
              Chụp ảnh
            </button>
            <button type="button" class="btn-wizard-back" onclick="
                    document.getElementById('journalGalleryInput').click()
                  " style="
                    flex: 1;
                    height: 38px;
                    font-size: 0.76rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                  ">
              <i data-lucide="image" style="width: 15px; height: 15px; color: var(--primary)"></i>
              Thư viện
            </button>
          </div>
          <input type="file" id="journalCameraInput" accept="image/*" capture="environment" style="display: none"
            onchange="handleJournalPhotoChange(event.target.files[0])" />
          <input type="file" id="journalGalleryInput" accept="image/*" style="display: none"
            onchange="handleJournalPhotoChange(event.target.files[0])" />

          <!-- Thumbnail preview if image attached -->
          <div id="journalPhotoPreviewBox" style="
                  display: none;
                  align-items: center;
                  gap: 10px;
                  margin-top: 8px;
                  padding: 8px 10px;
                  background: var(--bg-card-subtle);
                  border-radius: var(--radius-sm);
                  border: 1px solid var(--border-card);
                ">
            <img id="journalPhotoPreviewImg" src="" style="
                    width: 44px;
                    height: 44px;
                    object-fit: cover;
                    border-radius: 8px;
                    border: 1px solid var(--border-card);
                  " alt="Nhật ký" />
            <div style="flex: 1; min-width: 0">
              <div style="
                      font-size: 0.76rem;
                      font-weight: 700;
                      color: var(--text-primary);
                    ">
                Đã đính kèm ảnh
              </div>
              <div id="journalPhotoSizeText" style="font-size: 0.68rem; color: var(--text-secondary)">
                Ảnh đã tối ưu hóa
              </div>
            </div>
            <button type="button" class="btn-icon-subtle" onclick="removeJournalPhoto()"
              style="color: var(--expense); width: 32px; height: 32px" title="Xóa ảnh">
              <i data-lucide="x" style="width: 16px; height: 16px"></i>
            </button>
          </div>
          <input type="hidden" id="journalEntryPhoto" value="" />
        </div>

        <!-- Thẻ Hashtag -->
        <div class="form-group">
          <label class="form-label">Thẻ cảm xúc / Mục tiêu</label>
          <input type="text" class="form-input" id="journalEntryTags"
            placeholder="#TiếtKiệm, #ĂnUống, #ĐầuTư, #HọcTập" />
        </div>

        <button type="submit" class="btn-cta-primary btn-journal-accent"
          style="width: 100%; height: 44px; font-size: 0.88rem; margin-top: 6px">
          Lưu nhật ký
        </button>
      </form>
    </div>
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

        <button type="submit" class="btn-cta-primary btn-savings-accent"
          style="width: 100%; height: 44px; font-size: 0.88rem; margin-top: 8px">
          Lưu mục tiêu
        </button>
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

        <button type="submit" class="btn-cta-income" style="width: 100%; height: 44px; margin-top: 8px">
          <i data-lucide="piggy-bank" style="width: 16px; height: 16px"></i>
          <span>Xác nhận nạp tiền</span>
        </button>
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
          Cảnh báo hạn mức, định kỳ &amp; thói quen 100% offline
        </span>
        <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="exportRecurringIcsCalendar()"
          style="height: 28px; padding: 0 10px; font-size: 0.7rem; display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0;">
          <i data-lucide="calendar-plus" style="width: 13px; height: 13px; color: var(--primary)"></i>
          Xuất .ics
        </button>
      </div>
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
    <div style="display: flex; gap: 8px; justify-content: flex-end">
      <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="resolveBackupPasswordModal(false)"
        style="height: 38px; padding: 0 16px">
        Hủy
      </button>
      <button type="button" class="btn-cta-primary btn-cta-sm" id="backupPasswordConfirmBtn"
        onclick="resolveBackupPasswordModal(true)" style="height: 38px; padding: 0 18px">
        Xác nhận
      </button>
    </div>
  </div>
</div>`;
