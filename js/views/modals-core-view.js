/* ==========================================================================
   FINMASTER SPA VIEW: CORE MODALS & BOTTOM SHEETS
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["modals-core"] = () => `    <!-- ======================================================================
       MODALS & BOTTOM SHEETS
       ====================================================================== -->

    <!-- MODAL: CHUYỂN TIỀN GIỮA CÁC VÍ (WALLET TRANSFER) -->
    <div class="modal-overlay" id="transferModal">
      <div class="bottom-sheet" style="max-height: 90dvh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
            <i data-lucide="arrow-left-right" style="width: 16px; height: 16px; color: var(--primary)"></i>
            <span>Chuyển tiền nội bộ</span>
          </div>
          <button type="button" class="btn-icon-subtle" id="closeTransferHeaderBtn" data-modal-close="transferModal" title="Đóng">
            <i data-lucide="x" style="width: 17px; height: 17px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <div class="form-card-group" style="display: flex; align-items: flex-end; gap: 8px">
            <div class="form-group" style="flex: 1; margin-bottom: 0">
              <label class="form-label">Từ ví</label>
              <select class="form-input" id="transferFromWalletSelect"></select>
            </div>
            <button type="button" class="btn-icon-subtle" id="swapTransferWalletsBtn" title="Đổi chiều ví" style="flex-shrink: 0; margin-bottom: 1px">
              <i data-lucide="arrow-left-right" style="width: 15px; height: 15px; color: var(--primary)"></i>
            </button>
            <div class="form-group" style="flex: 1; margin-bottom: 0">
              <label class="form-label">Đến ví</label>
              <select class="form-input" id="transferToWalletSelect"></select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Số tiền (₫)</label>
            <input
              type="text"
              inputmode="numeric"
              class="amount-hero-input"
              id="transferAmountInput"
              placeholder="0"
            />
            <div class="quick-chips-strip" data-target-input="transferAmountInput">
              <button type="button" class="quick-chip-btn" data-quick-amt="100000">100k</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="500000">500k</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="1000000">1Tr</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="2000000">2Tr</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="5000000">5Tr</button>
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Ngày</label>
              <input type="date" class="form-input" id="transferDateInput" />
            </div>
            <div class="form-group">
              <label class="form-label">Ghi chú</label>
              <div class="input-icon-wrap">
                <i data-lucide="file-text"></i>
                <input
                  type="text"
                  class="form-input"
                  id="transferNoteInput"
                  placeholder="Rút ATM..."
                />
              </div>
            </div>
          </div>

          <div style="margin-top: 14px">
            <div class="swipe-container compact dual-swipe-container" id="swipeTransferDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Chuyển ví</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: THIẾT LẬP / TẠO NGÂN SÁCH (BUDGET CREATOR MODAL) -->
    <div class="modal-overlay" id="budgetCreateModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div
            class="sheet-title"
            id="budgetCreateModalTitle"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="target"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            Thiết lập ngân sách
          </div>
          <button class="btn-icon-subtle" id="closeBudgetCreateModalBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <input type="hidden" id="budgetCreateCategoryId" value="" />
          <div class="form-group">
            <label class="form-label">Loại ngân sách</label>
            <div
              class="pill-tabs"
              id="budgetCreateScopeTabs"
              style="margin-bottom: 10px"
            >
              <button
                type="button"
                class="pill-tab-btn active"
                data-bscope="category"
              >
                Từng danh mục
              </button>
              <button type="button" class="pill-tab-btn" data-bscope="monthly">
                Tổng tháng
              </button>
            </div>
          </div>

          <div class="form-group" id="budgetCreateCategoryGroup">
            <label class="form-label">Chọn danh mục chi tiêu</label>
            <select class="form-input" id="budgetCreateCategorySelect"></select>
          </div>

          <div class="form-group">
            <label class="form-label">Hạn mức ngân sách (₫)</label>
            <input
              type="text"
              inputmode="numeric"
              class="form-input"
              id="budgetCreateAmountInput"
              placeholder="0"
              style="font-size: 1.15rem; font-weight: 800"
            />
            <div
              style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px"
            >
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setBudgetModalAmount(500000)"
              >
                500k
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setBudgetModalAmount(1000000)"
              >
                1 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setBudgetModalAmount(2000000)"
              >
                2 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setBudgetModalAmount(5000000)"
              >
                5 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setBudgetModalAmount(10000000)"
              >
                10 Triệu
              </button>
            </div>
          </div>

          <div style="margin-top: 18px">
            <div class="swipe-container compact dual-swipe-container" id="swipeBudgetCreateDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Lưu ngân sách</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: QUẢN LÝ NGÂN SÁCH THEO TỪNG DANH MỤC -->
    <div class="modal-overlay" id="categoryBudgetsModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div
            class="sheet-title"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="target"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            Hạn mức danh mục
          </div>
          <button class="btn-icon-subtle" id="closeCatBudgetsModalBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <p
            style="
              font-size: 0.72rem;
              color: var(--text-secondary);
              margin-bottom: 12px;
            "
          >
            Hạn mức chi tiêu theo từng nhóm.
          </p>
          <div
            id="categoryBudgetsListContainer"
            style="display: flex; flex-direction: column; gap: 8px"
          ></div>
        </div>
      </div>
    </div>

    <!-- MODAL: TẠO / SỬA KHOẢN ĐỊNH KỲ (RECURRING FORM MODAL) -->
    <div class="modal-overlay" id="recurringFormModal">
      <div class="bottom-sheet" style="max-height: 88vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div
            class="sheet-title"
            id="recurringFormTitle"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="repeat"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            Thêm khoản định kỳ
          </div>
          <button
            type="button"
            class="btn-icon-subtle"
            id="closeRecurringFormBtn"
          >
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body" style="padding-bottom: 24px">
          <input type="hidden" id="recurringEditId" value="" />

          <!-- Tên khoản định kỳ -->
          <div class="form-group">
            <label class="form-label">Tên khoản định kỳ</label>
            <input
              type="text"
              class="form-input"
              id="recurringTitleInput"
              placeholder="Ví dụ: Lương hàng tháng, Tiền nhà, Tiền mạng..."
            />
          </div>

          <!-- Phân loại Thu nhập / Chi tiêu -->
          <div class="form-group">
            <label class="form-label">Loại giao dịch</label>
            <div
              class="pill-tabs"
              id="recurringFormTypeTabs"
              style="margin-bottom: 6px"
            >
              <button
                type="button"
                class="pill-tab-btn active"
                data-rftype="income"
              >
                Thu nhập
              </button>
              <button type="button" class="pill-tab-btn" data-rftype="expense">
                Chi tiêu
              </button>
            </div>
          </div>

          <!-- Số tiền -->
          <div class="form-group">
            <label class="form-label">Số tiền (₫)</label>
            <input
              type="text"
              inputmode="numeric"
              class="form-input"
              id="recurringAmountInput"
              placeholder="0"
              style="font-size: 1.15rem; font-weight: 800"
            />
            <div
              style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px"
            >
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setRecurringFormAmount(500000)"
              >
                500k
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setRecurringFormAmount(1000000)"
              >
                1 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setRecurringFormAmount(2000000)"
              >
                2 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setRecurringFormAmount(5000000)"
              >
                5 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setRecurringFormAmount(10000000)"
              >
                10 Triệu
              </button>
              <button
                type="button"
                class="budget-quick-adjust-btn"
                onclick="setRecurringFormAmount(20000000)"
              >
                20 Triệu
              </button>
            </div>
          </div>

          <!-- Danh mục & Ví -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">
            <div class="form-group">
              <label class="form-label">Danh mục</label>
              <select class="form-input" id="recurringCategorySelect"></select>
            </div>
            <div class="form-group">
              <label class="form-label">Ví thanh toán</label>
              <select class="form-input" id="recurringWalletSelect"></select>
            </div>
          </div>

          <!-- Ngày bắt đầu / chu kỳ định kỳ -->
          <div class="form-group">
            <label class="form-label">Ngày bắt đầu áp dụng</label>
            <input
              type="date"
              class="form-input"
              id="recurringStartDateInput"
            />
            <div
              style="
                font-size: 0.7rem;
                color: var(--text-secondary);
                margin-top: 4px;
                display: flex;
                align-items: center;
                gap: 4px;
              "
            >
              <i
                data-lucide="info"
                style="width: 12px; height: 12px; color: var(--primary)"
              ></i>
              <span
                >Hệ thống ghi nhận vào ngày này và tự động lặp lại hàng tháng
                tiếp theo.</span
              >
            </div>
          </div>

          <!-- Tùy chọn nâng cao: Thuộc công việc / Đi làm & Kích hoạt -->
          <div
            class="surface-inset-box"
            style="
              display: flex;
              flex-direction: column;
              gap: 10px;
              margin-top: 8px;
              padding: 10px 12px;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <span
                style="
                  font-size: 0.78rem;
                  font-weight: 700;
                  color: var(--text-primary);
                  display: flex;
                  align-items: center;
                  gap: 6px;
                "
              >
                <i
                  data-lucide="briefcase"
                  style="width: 14px; height: 14px; color: var(--work)"
                ></i>
                Thuộc tài chính Đi làm
              </span>
              <label class="custom-toggle">
                <input type="checkbox" id="recurringIsWorkToggle" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <span
                style="
                  font-size: 0.78rem;
                  font-weight: 700;
                  color: var(--text-primary);
                  display: flex;
                  align-items: center;
                  gap: 6px;
                "
              >
                <i
                  data-lucide="zap"
                  style="width: 14px; height: 14px; color: var(--mint)"
                ></i>
                Bật tự động định kỳ
              </span>
              <label class="custom-toggle">
                <input type="checkbox" id="recurringActiveToggle" checked />
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <!-- Thanh trượt 2 chiều (Hủy / Lưu định kỳ) -->
          <div style="margin-top: 18px">
            <div class="swipe-container compact dual-swipe-container" id="swipeRecurringDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Lưu định kỳ</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: QUẢN LÝ VÍ TIỀN (WALLET MANAGER) -->
    <div class="modal-overlay" id="walletManageModal">
      <div class="bottom-sheet" style="max-height: 80vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div
            class="sheet-title"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="wallet"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            Ví tài khoản
          </div>
          <button class="btn-icon-subtle" id="closeWalletModalBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <button
            id="openAddWalletFromManagerBtn"
            style="
              width: 100%;
              height: 40px;
              border-radius: var(--radius-sm);
              background: var(--fm-btn-pri-bg, var(--primary-solid, var(--primary)));
              color: var(--fm-btn-pri-color, var(--primary-ink, #fff));
              border: none;
              font-weight: 700;
              font-size: 0.82rem;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 6px;
              margin-bottom: 12px;
            "
          >
            <i data-lucide="plus" style="width: 16px; height: 16px"></i> + Thêm
            ví
          </button>
          <div
            id="walletListContainer"
            style="display: flex; flex-direction: column; gap: 8px"
          ></div>
        </div>
      </div>
    </div>

    <!-- MODAL: TẠO / SỬA VÍ TÀI KHOẢN (FULL-FEATURED WALLET FORM) -->
    <div class="modal-overlay" id="walletFormModal">
      <div class="bottom-sheet" style="max-height: 88vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title" id="walletFormTitle">Thêm ví</div>
          <button class="btn-icon-subtle" id="closeWalletFormBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <form
            id="walletFormMain"
            onsubmit="
              event.preventDefault();
              saveWalletFromForm();
            "
          >
            <input type="hidden" id="walletFormEditId" value="" />

            <div class="form-group">
              <label class="form-label">Tên ví</label>
              <input
                type="text"
                class="form-input"
                id="walletFormName"
                placeholder="VD: Techcombank, Tiền mặt..."
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">Loại tài khoản</label>
              <select class="form-input" id="walletFormType" onchange="syncWalletTypeExtraFields()">
                <option value="bank">Ngân hàng</option>
                <option value="cash">Tiền mặt</option>
                <option value="ewallet">Ví điện tử</option>
                <option value="credit">Thẻ tín dụng</option>
                <option value="savings">Tiết kiệm</option>
                <option value="asset">Tích sản (Vàng / Ngoại tệ)</option>
              </select>
            </div>

            <!-- Conditional: Credit Card Limit & Statement Day -->
            <div id="walletCreditGroup" class="surface-inset-box" style="display: none; padding: 10px 12px; margin-bottom: 12px">
              <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 8px">
                <div>
                  <label class="form-label" style="font-size: 0.7rem">Hạn mức thẻ (₫)</label>
                  <input type="text" inputmode="numeric" class="form-input" id="walletCreditLimitInput" placeholder="VD: 30.000.000" style="height: 36px; font-size: 0.8rem" />
                </div>
                <div>
                  <label class="form-label" style="font-size: 0.7rem">Ngày sao kê</label>
                  <input type="number" min="1" max="31" class="form-input" id="walletStatementDayInput" placeholder="20" style="height: 36px; font-size: 0.8rem" />
                </div>
              </div>
            </div>

            <!-- Conditional: Gold / Currency Asset Valuation -->
            <div id="walletAssetGroup" class="surface-inset-box" style="display: none; padding: 10px 12px; margin-bottom: 12px">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px">
                <div>
                  <label class="form-label" style="font-size: 0.7rem">Đơn vị (chỉ, USD...)</label>
                  <input type="text" class="form-input" id="walletAssetUnitInput" placeholder="chỉ" value="chỉ" oninput="recalcWalletAssetValue()" style="height: 36px; font-size: 0.8rem" />
                </div>
                <div>
                  <label class="form-label" style="font-size: 0.7rem">Số lượng</label>
                  <input type="number" step="0.01" class="form-input" id="walletAssetQtyInput" placeholder="1" oninput="recalcWalletAssetValue()" style="height: 36px; font-size: 0.8rem" />
                </div>
              </div>
              <div>
                <label class="form-label" style="font-size: 0.7rem">Đơn giá quy đổi (₫ / 1 đơn vị)</label>
                <input type="text" inputmode="numeric" class="form-input" id="walletAssetRateInput" placeholder="VD: 8.500.000" oninput="recalcWalletAssetValue()" style="height: 36px; font-size: 0.8rem" />
              </div>
            </div>

            <div class="form-group" id="walletFormInitialBalanceGroup">
              <label class="form-label">Số dư ban đầu (₫)</label>
              <input
                type="text"
                inputmode="numeric"
                class="form-input"
                id="walletFormInitialBalance"
                placeholder="0"
                value="0"
                style="font-size: 1.1rem; font-weight: 800"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Màu sắc</label>
              <div
                id="walletColorPalette"
                style="display: flex; gap: 8px; flex-wrap: wrap"
              ></div>
            </div>

            <div class="form-group">
              <label class="form-label">Biểu tượng</label>
              <div
                id="walletIconPicker"
                style="
                  display: grid;
                  grid-template-columns: repeat(6, 1fr);
                  gap: 8px;
                  max-height: 140px;
                  overflow-y: auto;
                "
              ></div>
            </div>

            <div
              class="surface-inset-box"
              style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 12px;
                margin-bottom: 14px;
              "
            >
              <div>
                <div
                  style="
                    font-size: 0.82rem;
                    font-weight: 700;
                    color: var(--text-primary);
                  "
                >
                  Đặt làm mặc định
                </div>
              </div>
              <label class="switch-toggle">
                <input type="checkbox" id="walletFormIsDefault" />
                <span class="switch-slider"></span>
              </label>
            </div>

            <div class="swipe-container compact" id="swipeWalletFormConfirm" data-no-sheet-drag="true" style="margin-top: 6px">
              <div class="swipe-track-fill"></div>
              <div class="swipe-text">Trượt sang phải để lưu ví</div>
              <div class="swipe-thumb">
                <i data-lucide="arrow-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- MODAL: QUẢN LÝ DANH MỤC (CATEGORY MANAGER) -->
    <div class="modal-overlay" id="categoryManagerModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div
            class="sheet-title"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="tag"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            Danh mục
          </div>
          <button class="btn-icon-subtle" id="closeCategoryModalBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <div
            style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 10px;
            "
          >
            <div class="pill-tabs" id="categoryTabFilter">
              <button class="pill-tab-btn active" data-cattab="expense">
                Chi tiêu
              </button>
              <button class="pill-tab-btn" data-cattab="income">
                Thu nhập
              </button>
            </div>
            <button
              id="openCreateCategoryModalBtn"
              class="btn-cta-primary btn-cta-sm"
            >
            >
              + Thêm
            </button>
          </div>
          <div
            id="categoryManagerList"
            style="display: flex; flex-direction: column; gap: 6px"
          ></div>
        </div>
      </div>
    </div>

    <!-- MODAL: TỰ ĐỘNG / TẠO DANH MỤC THÔNG MINH CHO GHI NHANH -->
      <!-- MODAL: PHÁT HIỆN DANH MỤC MỚI (COMPACT, GỌN GÀNG, ÍT CHỮ) -->
    <div class="modal-overlay" id="smartCategoryPromptModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header" style="padding-bottom: 6px">
          <div style="display: flex; align-items: center; gap: 7px">
            <div style="width: 26px; height: 26px; border-radius: 7px; background: rgba(16, 185, 129, 0.15); color: #10B981; display: flex; align-items: center; justify-content: center">
              <i data-lucide="sparkles" style="width: 14px; height: 14px"></i>
            </div>
            <div class="sheet-title" style="margin: 0; font-size: 0.88rem; font-weight: 800">Phát hiện danh mục mới</div>
          </div>
          <button type="button" class="btn-icon-subtle" onclick="closeSmartCategoryPromptModal()">
            <i data-lucide="x" style="width: 16px; height: 16px"></i>
          </button>
        </div>

        <div class="sheet-body" style="padding-bottom: 20px">
          <!-- 1. Tóm tắt giao dịch đang ghi (Gọn gàng) -->
          <div class="smart-cat-tx-preview" id="smartCatTxPreview">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
              <div style="min-width: 0; flex: 1">
                <div id="smartCatTxNote" style="font-size: 0.88rem; font-weight: 800; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Đổ xăng</div>
                <div id="smartCatTxCategory" style="font-size: 0.68rem; color: var(--text-secondary); margin-top: 1px">
                  Đề xuất: <b id="smartCatTxCategoryName" style="color: var(--primary)">Đổ xăng</b>
                </div>
              </div>
              <div style="text-align: right; flex-shrink: 0">
                <div id="smartCatTxAmount" style="font-size: 0.95rem; font-weight: 900; color: var(--expense)">-50.000 ₫</div>
                <div id="smartCatTxBadges" style="display: flex; gap: 4px; justify-content: flex-end; margin-top: 2px"></div>
              </div>
            </div>
          </div>

          <!-- 2. Nút tạo nhanh danh mục đề xuất -->
          <div style="margin-top: 10px">
            <button type="button" class="smart-cat-auto-btn" id="smartCatAutoCreateBtn" onclick="executeAutoCreateCategoryAndSave()">
              <div class="auto-btn-icon-box" id="smartCatAutoIconBox">
                <i data-lucide="fuel" id="smartCatAutoIcon" style="width: 15px; height: 15px"></i>
              </div>
              <div style="flex: 1; text-align: left; min-width: 0">
                <div style="font-weight: 800; font-size: 0.8rem; display: flex; align-items: center; gap: 4px; flex-wrap: wrap">
                  <span>Tạo danh mục</span>
                  <span id="smartCatAutoNameBadge" class="auto-name-highlight">"Đổ xăng"</span>
                </div>
              </div>
              <i data-lucide="arrow-right" style="width: 14px; height: 14px; opacity: 0.9"></i>
            </button>
          </div>

          <!-- 3. Nút gộp vào danh mục tương tự (nếu có) -->
          <div id="smartCatSuggestWrap" style="margin-top: 7px; display: none">
            <button type="button" class="smart-cat-suggest-btn" id="smartCatSuggestBtn" onclick="executeAssignExistingCategoryAndSave()">
              <div style="display: flex; align-items: center; gap: 7px">
                <div id="smartCatSuggestIconBox" style="width: 24px; height: 24px; border-radius: 6px; display: flex; align-items: center; justify-content: center; background: rgba(59, 130, 246, 0.15); color: #3B82F6">
                  <i data-lucide="car" id="smartCatSuggestIcon" style="width: 13px; height: 13px"></i>
                </div>
                <div style="font-size: 0.74rem; font-weight: 700; color: var(--text-primary)">
                  Gộp vào <span id="smartCatSuggestName" style="color: var(--primary)">Di chuyển & Xăng</span>
                </div>
              </div>
              <i data-lucide="chevron-right" style="width: 14px; height: 14px; color: var(--text-secondary)"></i>
            </button>
          </div>

          <!-- 4. Tùy chỉnh danh mục thủ công (gọn gàng, font nhỏ) -->
          <div class="smart-cat-custom-box" style="margin-top: 10px">
            <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-secondary); margin-bottom: 5px">
              TỰ CHỈNH DANH MỤC
            </div>
            <div style="display: flex; gap: 6px; margin-bottom: 7px">
              <input type="text" id="smartCatCustomNameInput" class="form-input" style="flex: 1; padding: 6px 10px; font-size: 0.78rem; height: 32px" placeholder="Tên danh mục..." />
              <select id="smartCatCustomTypeSelect" class="form-input" style="width: 95px; padding: 6px 6px; font-size: 0.74rem; height: 32px">
                <option value="expense">Chi tiêu</option>
                <option value="income">Thu nhập</option>
              </select>
            </div>

            <div style="font-size: 0.64rem; color: var(--text-secondary); margin-bottom: 2px">Biểu tượng & Màu:</div>
            <div class="smart-cat-icon-row" id="smartCatIconRow"></div>
            <div class="smart-cat-color-row" id="smartCatColorRow" style="margin-top: 4px"></div>

            <button type="button" class="btn-primary" style="width: 100%; margin-top: 9px; height: 32px; padding: 0; font-size: 0.76rem; font-weight: 700" onclick="executeCustomCreateCategoryAndSave()">
              Tạo danh mục & Ghi
            </button>
          </div>

          <!-- 5. Gán vào danh mục có sẵn -->
          <div style="margin-top: 10px">
            <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-secondary); margin-bottom: 5px">
              HOẶC CHỌN DANH MỤC CÓ SẴN:
            </div>
            <div class="smart-cat-existing-chips" id="smartCatExistingChips"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: TẠO/SỬA DANH MỤC CHI TIẾT -->
    <div class="modal-overlay" id="createCategoryModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title" id="createCategoryTitle">Thêm danh mục</div>
          <button class="btn-icon-subtle" id="closeCreateCategoryBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <input type="hidden" id="editCategoryId" value="" />
          <div class="form-group">
            <label class="form-label">Tên danh mục</label>
            <input
              type="text"
              class="form-input"
              id="newCategoryName"
              placeholder="Tên danh mục..."
            />
          </div>
          <div class="form-group">
            <label class="form-label">Loại</label>
            <select class="form-input" id="newCategoryType">
              <option value="expense">Chi tiêu</option>
              <option value="income">Thu nhập</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Màu sắc</label>
            <div
              id="catColorPalette"
              style="display: flex; gap: 8px; flex-wrap: wrap"
            ></div>
          </div>
          <div class="form-group">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 6px;
              "
            >
              <label class="form-label" style="margin: 0">Biểu tượng</label>
              <span
                id="selectedCatIconName"
                style="
                  font-size: 0.68rem;
                  font-weight: 700;
                  color: var(--primary);
                "
                >utensils</span
              >
            </div>
            <!-- Categorized Group Tabs -->
            <div
              id="catIconGroupTabs"
              style="
                display: flex;
                gap: 6px;
                overflow-x: auto;
                padding-bottom: 6px;
                margin-bottom: 8px;
                scrollbar-width: none;
              "
            ></div>
            <!-- Categorized Icon Grid -->
            <div
              id="catIconPicker"
              class="surface-inset-box"
              style="
                display: grid;
                grid-template-columns: repeat(6, 1fr);
                gap: 8px;
                max-height: 180px;
                overflow-y: auto;
                padding: 4px;
              "
            ></div>
          </div>
          <div class="swipe-container compact" id="swipeCategoryFormConfirm" data-no-sheet-drag="true" style="margin-top: 14px">
            <div class="swipe-track-fill"></div>
            <div class="swipe-text">Trượt sang phải để lưu danh mục</div>
            <div class="swipe-thumb">
              <i data-lucide="arrow-right" style="width: 18px; height: 18px"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: SỐ DƯ BAN ĐẦU -->
    <div class="modal-overlay" id="initialBalanceModal">
      <div class="bottom-sheet" style="max-height: 85dvh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
            <i data-lucide="wallet" style="width: 16px; height: 16px; color: var(--primary)"></i>
            <span>Số dư ban đầu</span>
          </div>
          <button type="button" class="btn-icon-subtle" data-modal-close="initialBalanceModal" title="Đóng">
            <i data-lucide="x" style="width: 17px; height: 17px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <div class="form-group">
            <label class="form-label">Số tiền (₫)</label>
            <input
              type="text"
              inputmode="numeric"
              class="amount-hero-input"
              id="initialBalanceInput"
              placeholder="0"
            />
          </div>
          <div class="form-group" style="width: 100%; box-sizing: border-box">
            <label class="form-label">Ngày hiệu lực</label>
            <input
              type="date"
              class="form-input"
              id="initialBalanceDateInput"
            />
          </div>
          <div style="margin-top: 14px">
            <div class="swipe-container compact dual-swipe-container" id="swipeInitialBalanceDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Lưu số dư</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: HẠN MỨC NGÂN SÁCH THÁNG -->
    <!-- MODAL: HẠN MỨC NGÂN SÁCH THÁNG -->
    <div class="modal-overlay" id="budgetModal">
      <div class="bottom-sheet" style="max-height: 85dvh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title" style="display: flex; align-items: center; gap: 6px">
            <i data-lucide="target" style="width: 16px; height: 16px; color: var(--primary)"></i>
            <span>Hạn mức tháng</span>
          </div>
          <button type="button" class="btn-icon-subtle" data-modal-close="budgetModal" title="Đóng">
            <i data-lucide="x" style="width: 17px; height: 17px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <div class="form-group">
            <label class="form-label">Hạn mức chi tiêu tháng (₫)</label>
            <input
              type="text"
              inputmode="numeric"
              class="amount-hero-input"
              id="budgetInput"
              placeholder="15.000.000"
            />
            <div class="quick-chips-strip" data-target-input="budgetInput">
              <button type="button" class="quick-chip-btn" data-quick-amt="5000000">5Tr</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="10000000">10Tr</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="15000000">15Tr</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="20000000">20Tr</button>
              <button type="button" class="quick-chip-btn" data-quick-amt="30000000">30Tr</button>
            </div>
          </div>
          <div style="margin-top: 14px">
            <div class="swipe-container compact dual-swipe-container" id="swipeBudgetDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Lưu hạn mức</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: XÁC NHẬN AN TOÀN -->
    <div
      class="modal-overlay"
      id="confirmDialogModal"
      style="align-items: center"
    >
      <div
        class="editorial-card"
        style="width: 90%; max-width: 340px; padding: 22px; text-align: center"
      >
        <div
          style="
            width: 50px;
            height: 50px;
            border-radius: var(--radius-full);
            background: var(--expense-bg);
            color: var(--expense);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 12px;
          "
        >
          <i data-lucide="alert-triangle" style="width: 24px; height: 24px"></i>
        </div>
        <h3
          style="font-size: 1.05rem; font-weight: 800; margin-bottom: 6px"
          id="dialogTitle"
        >
          Xác nhận
        </h3>
        <p
          style="
            font-size: 0.82rem;
            color: var(--text-secondary);
            margin-bottom: 18px;
          "
          id="dialogMessage"
        >
          Bạn có chắc chắn muốn thực hiện hành động này?
        </p>
        <div class="swipe-container compact dual-swipe-container" id="swipeDialogConfirmDual" data-left-tone="neutral" data-right-tone="danger" data-no-sheet-drag="true">
          <div class="dual-swipe-fill-left"></div>
          <div class="dual-swipe-fill-right"></div>
          <div class="dual-swipe-labels">
            <span class="dual-swipe-lbl left"><i data-lucide="x" style="width:13px;height:13px"></i><span data-dual-text>Hủy</span></span>
            <span class="dual-swipe-lbl right"><span data-dual-text>Đồng ý</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
          </div>
          <div class="dual-swipe-status"></div>
          <div class="swipe-thumb dual-swipe-thumb">
            <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: CHI TIẾT GIAO DỊCH (BOTTOM SHEET) -->
    <div class="modal-overlay" id="txDetailModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title">Chi tiết giao dịch</div>
          <button class="btn-icon-subtle" id="closeTxDetailBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body" id="txDetailBody"></div>
      </div>
    </div>

    <!-- MODAL: CẬP NHẬT HỒ SƠ NGƯỜI DÙNG (USER PROFILE & AVATAR) -->
    <div class="modal-overlay" id="userProfileModal">
      <div class="bottom-sheet" style="max-height: 88vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title">Chỉnh sửa hồ sơ</div>
          <button class="btn-icon-subtle" id="closeUserProfileModalBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <form
            id="userProfileForm"
            onsubmit="
              event.preventDefault();
              saveUserProfile();
            "
          >
            <!-- Avatar Preview & Upload -->
            <div
              style="
                display: flex;
                flex-direction: column;
                align-items: center;
                margin-bottom: 20px;
              "
            >
              <div
                class="profile-avatar-wrapper"
                style="width: 80px; height: 80px; margin-bottom: 12px"
              >
                <div
                  id="modalAvatarPreview"
                  class="profile-avatar-img"
                  style="width: 80px; height: 80px; font-size: 2rem"
                >
                  FM
                </div>
                <div
                  class="profile-avatar-badge"
                  style="width: 26px; height: 26px; cursor: pointer"
                  onclick="
                    document.getElementById('userAvatarFileInput').click()
                  "
                  title="Đổi ảnh"
                >
                  <i data-lucide="camera" style="width: 14px; height: 14px"></i>
                </div>
              </div>

              <div style="display: flex; gap: 8px">
                <button
                  type="button"
                  class="btn-wizard-back"
                  style="height: 34px; padding: 0 14px; font-size: 0.76rem"
                  onclick="
                    document.getElementById('userAvatarFileInput').click()
                  "
                >
                  <i data-lucide="image" style="width: 14px; height: 14px"></i>
                  Chọn ảnh từ máy
                </button>
                <button
                  type="button"
                  class="btn-wizard-back"
                  id="removeCustomAvatarBtn"
                  style="
                    height: 34px;
                    padding: 0 12px;
                    font-size: 0.76rem;
                    color: var(--expense);
                    display: none;
                  "
                >
                  Gỡ ảnh
                </button>
              </div>
              <input
                type="file"
                id="userAvatarFileInput"
                accept="image/*"
                style="display: none"
              />
            </div>

            <!-- Avatar Color/Preset Badges -->
            <div class="form-group">
              <label class="form-label">Chọn biểu tượng đại diện</label>
              <div
                id="avatarPresetsList"
                style="
                  display: flex;
                  gap: 8px;
                  justify-content: center;
                  flex-wrap: wrap;
                "
              ></div>
            </div>

            <!-- Tên người dùng -->
            <div class="form-group">
              <label class="form-label">Tên hiển thị</label>
              <input
                type="text"
                class="form-input"
                id="userProfileNameInput"
                placeholder="VD: Nguyễn Kiệt, Hoàng Nam..."
                required
                style="font-weight: 700; font-size: 1rem"
              />
            </div>

            <!-- Danh hiệu / Tiểu sử -->
            <div class="form-group">
              <label class="form-label">Chức danh / Tiểu sử ngắn</label>
              <input
                type="text"
                class="form-input"
                id="userProfileTitleInput"
                placeholder="VD: Quản lý tài chính cá nhân, Doanh nhân..."
              />
            </div>

            <!-- Thanh trượt xác nhận lưu -->
            <div class="swipe-container compact" id="swipeUserProfileConfirm" data-no-sheet-drag="true" style="margin-top: 12px">
              <div class="swipe-track-fill"></div>
              <div class="swipe-text">Trượt sang phải để lưu hồ sơ</div>
              <div class="swipe-thumb">
                <i data-lucide="arrow-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- MODAL: CHỌN TRANG GHIM VÀO THANH ĐIỀU HƯỚNG -->
    <div class="modal-overlay" id="navSlotPickerModal">
      <div class="bottom-sheet" style="max-height: 85vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div class="sheet-title" id="navSlotPickerTitle">
            Ghim trang vào thanh điều hướng
          </div>
          <button class="btn-icon-subtle" id="closeNavSlotPickerModalBtn">
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>
        <div class="sheet-body">
          <p
            style="
              font-size: 0.78rem;
              color: var(--text-secondary);
              margin-bottom: 12px;
            "
          >
            Chọn một trang bên dưới để gán vào vị trí tab đã chọn:
          </p>
          <div id="navSlotPickerList"></div>
        </div>
      </div>
    </div>

    <!-- MODAL: TRỢ LÝ CHATBOT TÀI CHÍNH (FULL INTERACTIVE CHAT SHEET) -->
    <div class="modal-overlay" id="smartChatbotModal">
      <div class="bottom-sheet smart-chatbot-sheet" style="height: 84dvh; max-height: 92dvh; display: flex; flex-direction: column">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header smart-chat-modal-header">
          <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1">
            <div class="smart-chat-modal-pet" id="smartChatModalPetAvatar"></div>
            <div style="min-width: 0">
              <div class="sheet-title" id="smartChatModalTitle" style="font-size: 0.92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">
                Trợ lý Chatbot Tài chính
              </div>
              <div id="smartChatModalSubtitle" style="font-size: 0.65rem; font-weight: 700; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis">
                Offline NLU Engine (&lt;5ms · Bảo mật 100%)
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0">
            <button
              type="button"
              class="btn-icon-subtle"
              id="smartChatModalSearchToggleBtn"
              onclick="toggleSmartChatHistorySearch()"
              title="Tìm kiếm lịch sử chat"
            >
              <i data-lucide="search" style="width: 15px; height: 15px"></i>
            </button>
            <button
              type="button"
              class="btn-icon-subtle"
              id="smartChatAiSettingsJumpBtn"
              onclick="if(typeof closeModalSmooth==='function')closeModalSmooth('smartChatbotModal');if(typeof switchActiveScreen==='function')switchActiveScreen('settings');setTimeout(()=>{document.getElementById('settingsChatbotCard')?.scrollIntoView?.({behavior:'smooth',block:'center'});},160);"
              title="Cài đặt AI Hybrid / API Key"
            >
              <i data-lucide="sliders-horizontal" style="width: 15px; height: 15px"></i>
            </button>
            <button
              type="button"
              class="btn-icon-subtle"
              id="clearSmartChatBtn"
              onclick="clearSmartChatHistory()"
              title="Xóa lịch sử chat"
            >
              <i data-lucide="trash-2" style="width: 15px; height: 15px"></i>
            </button>
            <button type="button" class="btn-icon-subtle" data-modal-close="smartChatbotModal" title="Đóng">
              <i data-lucide="x" style="width: 17px; height: 17px"></i>
            </button>
          </div>
        </div>
        <div class="smart-chat-context-banner" id="smartChatModalContextBanner"></div>
        <div class="smart-chat-search-bar" id="smartChatModalSearchBar" style="display: none">
          <i data-lucide="search" style="width: 13px; height: 13px; color: var(--text-secondary); flex-shrink: 0"></i>
          <input
            type="text"
            id="smartChatModalSearchInput"
            placeholder="Tìm trong lịch sử chat..."
            autocomplete="off"
            oninput="setSmartChatSearchQuery(this.value)"
          />
          <button
            type="button"
            class="smart-chat-search-clear"
            id="smartChatModalSearchClearBtn"
            onclick="setSmartChatSearchQuery('');toggleSmartChatHistorySearch(false)"
            title="Đóng tìm kiếm"
          >✕</button>
        </div>
        <div class="cbv5-mode-tabs" id="smartChatModalModeTabs">
          <button type="button" class="cbv5-tab-btn is-active" data-tab="chat" onclick="FinMasterChatbotV5.setModalTabMode('chat')">💬 Chat</button>
          <button type="button" class="cbv5-tab-btn" data-tab="commands" onclick="FinMasterChatbotV5.setModalTabMode('commands')">⚡ Lệnh nhanh</button>
          <button type="button" class="cbv5-tab-btn" data-tab="pinned" onclick="FinMasterChatbotV5.setModalTabMode('pinned')">📌 Đã ghim</button>
        </div>
        <div class="cbv5-thread-rail" id="smartChatThreadRail"></div>
        <div class="smart-chat-pinned-strip" id="smartChatModalPinnedStrip" style="display: none"></div>
        <div class="sheet-body smart-chat-sheet-body" data-no-sheet-drag="true">
          <div class="smart-chat-modal-messages" id="smartChatModalMessages"></div>
        </div>
        <div class="cbv5-pane" id="smartChatCommandsPane" style="display: none" data-no-sheet-drag="true"></div>
        <div class="cbv5-pane" id="smartChatPinnedPane" style="display: none" data-no-sheet-drag="true"></div>
        <button type="button" class="cbv5-scroll-latest-btn" id="smartChatModalScrollBtn" onclick="FinMasterChatbotV5.jumpToLatest('modal')" title="Cuộn xuống mới nhất">↓<span class="cbv5-scroll-unread" style="display:none">0</span></button>
        <div class="sheet-sticky-footer smart-chat-sheet-footer" data-no-sheet-drag="true">
          <div class="cbv5-live-preview" id="smartChatModalLivePreview"></div>
          <div class="smart-chat-autocomplete" id="smartChatModalAutocomplete" style="display: none"></div>
          <div class="smart-chat-suggestions-row" id="smartChatModalSuggestions"></div>
          <div class="smart-chat-composer-tools" id="smartChatModalTools" style="display: none">
            <button type="button" class="smart-chat-tool-chip" onclick="runSmartChatComposerTool('camera')">📷 Quét bill</button>
            <button type="button" class="smart-chat-tool-chip" onclick="runSmartChatComposerTool('handsfree')">🎙️ Rảnh tay</button>
            <button type="button" class="smart-chat-tool-chip" onclick="runSmartChatComposerTool('digest')">🌙 Tổng kết</button>
            <button type="button" class="smart-chat-tool-chip" onclick="runSmartChatComposerTool('sms_demo')">📋 Mẫu SMS</button>
            <button type="button" class="smart-chat-tool-chip" onclick="runSmartChatComposerTool('calc_demo')">🧮 Phép tính</button>
            <button type="button" class="smart-chat-tool-chip" onclick="runSmartChatComposerTool('bank_modal')">🏦 Nhập SMS/CSV</button>
          </div>
          <form id="smartChatModalForm" onsubmit="handleSmartChatModalFormSubmit(event)" class="smart-chat-modal-composer">
            <div class="smart-input-wrapper">
              <button
                type="button"
                class="smart-chat-plus-btn"
                id="smartChatModalPlusBtn"
                onclick="toggleSmartChatComposerTools('modal')"
                title="Tiện ích nhanh"
              >
                <i data-lucide="plus" style="width: 14px; height: 14px"></i>
              </button>
              <input
                type="text"
                id="smartChatModalInput"
                placeholder="Nhắn thu/chi, /lệnh, @ví, dán SMS bank, hỏi số dư..."
                autocomplete="off"
                oninput="handleSmartChatInputTyping(this, 'modal')"
                onkeydown="handleSmartChatInputKeydown(event, 'modal')"
              />
              <button
                type="button"
                class="smart-voice-btn"
                id="smartChatModalVoiceBtn"
                onclick="startVoiceInputForTarget('smartChatModalInput', { mode: 'chat', buttonId: 'smartChatModalVoiceBtn' })"
                title="Nói tiếng Việt"
              >
                <i data-lucide="mic" style="width: 15px; height: 15px"></i>
              </button>
              <button type="submit" class="smart-quick-submit-btn" id="smartChatModalSendBtn" title="Gửi">
                <i data-lucide="send" style="width: 13px; height: 13px"></i>
                <span>Gửi</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

`;
