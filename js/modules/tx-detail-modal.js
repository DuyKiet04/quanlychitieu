let _txDetailMiniMap = null;
let _txDetailMiniMapObserver = null;

function destroyTxDetailMiniMap() {
  if (_txDetailMiniMap) {
    try {
      _txDetailMiniMap.remove();
    } catch (_) { }
    _txDetailMiniMap = null;
  }
}
window.destroyTxDetailMiniMap = destroyTxDetailMiniMap;

function ensureTxDetailMiniMapObserver(modal) {
  if (_txDetailMiniMapObserver || !modal || typeof MutationObserver === "undefined") return;
  _txDetailMiniMapObserver = new MutationObserver(() => {
    if (!modal.classList.contains("active")) {
      destroyTxDetailMiniMap();
    }
  });
  _txDetailMiniMapObserver.observe(modal, { attributes: true, attributeFilter: ["class"] });
}

window.openTransactionInAppMap = function (txId) {
  const tx = (State.transactions || []).find((t) => t.id === txId);
  if (!tx) return;
  const coords =
    typeof resolveTransactionCoordinates === "function"
      ? resolveTransactionCoordinates(tx)
      : (tx.location && tx.location.lat && tx.location.lng
        ? { lat: Number(tx.location.lat), lng: Number(tx.location.lng), address: tx.location.address || "" }
        : null);
  if (!coords) {
    if (typeof showToast === "function") showToast("Giao dịch này chưa có tọa độ bản đồ!", true);
    return;
  }
  destroyTxDetailMiniMap();
  const detailModal = document.getElementById("txDetailModal");
  if (detailModal) {
    if (typeof closeModalSmooth === "function") closeModalSmooth(detailModal);
    else detailModal.classList.remove("active");
  }
  // Reset map filters so the target transaction marker is guaranteed visible
  State.mapPeriod = "all";
  State.mapType = "all";
  State.mapSearch = "";
  State.mapCategoryFilter = "all";
  State.mapRadiusFilter = 0;
  State.mapDriverFilter = false;
  document.querySelectorAll("#mapTimeChipsBar .map-chip-btn[data-mperiod]").forEach((b) => {
    b.classList.toggle("active", b.dataset.mperiod === "all");
  });
  document.querySelectorAll("#mapTypeChipsBar .map-chip-btn[data-mtype], [data-gmap-type]").forEach((b) => {
    const val = b.dataset.mtype || b.dataset.gmapType;
    b.classList.toggle("active", val === "all");
  });
  const searchInp = document.getElementById("mapSearchInput");
  if (searchInp) searchInp.value = "";

  if (typeof switchActiveScreen === "function") {
    switchActiveScreen("map");
  }
  const focusTarget = () => {
    if (typeof renderSpendingMapScreen === "function") {
      renderSpendingMapScreen({ autoFit: false });
    }
    if (typeof spendingMap !== "undefined" && spendingMap) {
      try { spendingMap.invalidateSize({ pan: false }); } catch (_) { }
    }
    if (typeof window.selectMapClusterById === "function") {
      window.selectMapClusterById(tx.id);
    }
    if (typeof window.flyToMapPointAboveSheet === "function") {
      window.flyToMapPointAboveSheet(coords.lat, coords.lng, 17, { duration: 0.52, offsetY: 112 });
    } else if (typeof spendingMap !== "undefined" && spendingMap) {
      spendingMap.flyTo([coords.lat, coords.lng], 17, { duration: 0.52 });
    }
  };
  setTimeout(focusTarget, 180);
  setTimeout(() => {
    if (typeof spendingMap !== "undefined" && spendingMap && typeof window.flyToMapPointAboveSheet === "function") {
      try { spendingMap.invalidateSize({ pan: false }); } catch (_) { }
      window.flyToMapPointAboveSheet(coords.lat, coords.lng, 17, { duration: 0.35, offsetY: 112 });
    }
  }, 480);
};

function initTxDetailMiniMap(tx, coords) {
  destroyTxDetailMiniMap();
  if (!coords) return;
  const container = document.getElementById("txDetailMiniMap");
  if (!container || typeof L === "undefined") return;
  const lat = Number(coords.lat);
  const lng = Number(coords.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  const map = L.map(container, {
    zoomControl: false,
    attributionControl: false,
    dragging: true,
    touchZoom: true,
    scrollWheelZoom: false,
    doubleClickZoom: true,
  }).setView([lat, lng], 16);

  L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}", {
    subdomains: ["0", "1", "2", "3"],
    maxZoom: 20,
    detectRetina: Boolean(window.FinMasterGfx?.getMapRetina?.()),
  }).addTo(map);

  const isInc = tx.type === "income";
  const isTransfer = tx.type === "transfer";
  const pinColor = isTransfer ? "#6D28D9" : isInc ? "#059669" : "#ef4444";
  const shortAmt = typeof formatShortK === "function" ? formatShortK(tx.amount) : "";
  const pinLabel = `${isInc ? "+" : isTransfer ? "" : "-"}${shortAmt}`;
  const pinIcon = L.divIcon({
    className: "tx-detail-pin-wrap",
    html: `<div class="tx-detail-map-pin" style="background:${pinColor};"><span>${pinLabel}</span><i class="tx-detail-map-pin-tip" style="border-top-color:${pinColor};"></i></div>`,
    iconSize: [80, 34],
    iconAnchor: [40, 34],
  });
  L.marker([lat, lng], { icon: pinIcon }).addTo(map);
  _txDetailMiniMap = map;
  setTimeout(() => {
    try { if (_txDetailMiniMap === map) map.invalidateSize(); } catch (_) { }
  }, 160);
  setTimeout(() => {
    try { if (_txDetailMiniMap === map) map.invalidateSize(); } catch (_) { }
  }, 360);
}

/* Transaction Detail Bottom Sheet */
function openTxDetailModal(tx) {
  const modal = document.getElementById("txDetailModal");
  const body = document.getElementById("txDetailBody");
  destroyTxDetailMiniMap();
  ensureTxDetailMiniMapObserver(modal);
  const cat = State.categories.find((c) => c.id === tx.categoryId) || {
    name: "Khác",
    color: "#BFE8D5",
  };
  const wallet = State.wallets.find((w) => w.id === tx.walletId) || {
    name: "Tiền mặt",
  };
  const isInc = tx.type === "income";
  const isTransfer = tx.type === "transfer";
  const resolvedCoords =
    typeof resolveTransactionCoordinates === "function"
      ? resolveTransactionCoordinates(tx)
      : (tx.location && tx.location.lat && tx.location.lng
        ? { lat: Number(tx.location.lat), lng: Number(tx.location.lng), address: tx.location.address || "" }
        : null);
  const displayAddr = (tx.location && tx.location.address) || (resolvedCoords && resolvedCoords.address) || "";
  const safeAddr = String(displayAddr).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const coordText = resolvedCoords ? `${Number(resolvedCoords.lat).toFixed(5)}, ${Number(resolvedCoords.lng).toFixed(5)}` : "";

  body.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="font-size: 2.2rem; font-weight: 800; color: ${isTransfer ? "#6D28D9" : isInc ? "var(--income)" : "var(--expense)"};">
            ${isInc ? "+" : isTransfer ? "" : "-"}${formatVND(tx.amount)}
          </div>
          <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-secondary); margin-top: 4px;">
            ${isTransfer ? "Chuyển tiền nội bộ" : cat.name}
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px; font-size: 0.88rem; margin-bottom: 24px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">Ngày giao dịch</span>
            <span style="font-weight: 700;">${formatDateWithWeekday(tx.date)}</span>
          </div>
          ${displayAddr || resolvedCoords
      ? `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
              <span style="color: var(--text-secondary); display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                <i data-lucide="map-pin" style="width: 14px; height: 14px; color: var(--mint);"></i> Vị trí
              </span>
              <div style="text-align: right; max-width: 65%;">
                <span style="font-weight: 700; color: var(--text-primary); display: block;">${safeAddr || coordText}</span>
                ${resolvedCoords
        ? `
                  <button type="button" onclick="openTransactionInAppMap('${tx.id}')" class="tx-detail-open-map-link">
                    <i data-lucide="map" style="width: 11px; height: 11px;"></i> Mở trong bản đồ
                  </button>
                `
        : ""
      }
              </div>
            </div>
          `
      : ""
    }
          ${!isTransfer
      ? `
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Ví tài khoản</span>
              <span style="font-weight: 700;">${wallet.name}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Thuộc công việc</span>
              <span style="font-weight: 700;">${tx.isWork ? "Có (Work Finance)" : "Không"}</span>
            </div>
          `
      : `
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Từ ví</span>
              <span style="font-weight: 700;">${State.wallets.find((w) => w.id === tx.fromWalletId)?.name || "Ví nguồn"}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Đến ví</span>
              <span style="font-weight: 700;">${State.wallets.find((w) => w.id === tx.toWalletId)?.name || "Ví nhận"}</span>
            </div>
          `
    }
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">Ghi chú</span>
            <span style="font-weight: 700; text-align: right; max-width: 60%;">${tx.note || "Không có ghi chú"}</span>
          </div>
          ${tx.isDebt && !isTransfer
      ? `<div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: var(--text-secondary);">Cho mượn / IOU</span>
                  <span style="font-weight: 800; color: ${tx.debtSettled ? "var(--income)" : "#d97706"};">
                    ${tx.debtSettled ? "✓ Đã thu hồi" : (tx.debtorName ? `Đang cho ${tx.debtorName} mượn` : "Đang cho mượn")}
                  </span>
                </div>`
      : ""
    }
          ${tx.receipt
      ? `
            <div style="margin-top: 10px;">
              <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); display: block; margin-bottom: 6px;">Ảnh hóa đơn đính kèm:</span>
              <button type="button" class="tx-detail-receipt-btn" onclick="openReceiptStoryViewer('${tx.id}')" title="Chạm xem toàn màn hình">
                <img src="${tx.receipt}" style="width: 100%; max-height: 260px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-card); display: block;" alt="Hóa đơn">
                <span class="tx-detail-receipt-zoom-hint">↗ Xem toàn màn hình</span>
              </button>
            </div>
          `
      : ""
    }
          ${resolvedCoords
      ? `
            <div class="tx-detail-minimap-card" id="txDetailMiniMapCard" data-no-sheet-drag="true">
              <div class="tx-detail-minimap-head">
                <div class="tx-detail-minimap-meta">
                  <i data-lucide="map-pin" style="width: 13px; height: 13px; color: var(--primary, #10b981); flex-shrink: 0;"></i>
                  <span>${safeAddr || coordText}</span>
                </div>
                <button type="button" class="tx-detail-minimap-cta" onclick="openTransactionInAppMap('${tx.id}')">
                  <i data-lucide="locate-fixed" style="width: 12px; height: 12px;"></i>
                  <span>Mở trong bản đồ</span>
                </button>
              </div>
              <div class="tx-detail-minimap-canvas-wrap" data-no-sheet-drag="true">
                <div id="txDetailMiniMap" class="tx-detail-minimap-canvas"></div>
                <button type="button" class="tx-detail-minimap-zoom-pill" onclick="openTransactionInAppMap('${tx.id}')" title="Phóng to trong bản đồ">
                  <span>↗ Zoom vị trí</span>
                </button>
              </div>
            </div>
          `
      : ""
    }
        </div>

        <div style="display: flex; gap: 7px; margin-bottom: 12px;">
          <button id="copyTxInfoBtn" type="button" class="btn-cta-secondary" style="flex: 1; height: 36px; font-size: 0.74rem; gap: 5px;" title="Sao chép thông tin">
            <i data-lucide="copy" style="width: 14px; height: 14px;"></i>
            <span>Sao chép</span>
          </button>
          ${!isTransfer
      ? `
            <button id="duplicateTxBtn" type="button" class="btn-cta-secondary" style="flex: 1; height: 36px; font-size: 0.74rem; gap: 5px; background: var(--primary-glow); color: var(--primary);" title="Nhân bản giao dịch">
              <i data-lucide="copy-plus" style="width: 14px; height: 14px;"></i>
              <span>Nhân bản</span>
            </button>
          `
      : ""
    }
        </div>
        ${tx.isDebt && !tx.debtSettled && !isTransfer
      ? `<div class="swipe-container compact" id="swipeTxSettleDebt" data-no-sheet-drag="true" style="margin-bottom: 10px;">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt phải · Đã thu hồi ${formatVND(tx.amount)}</div>
                <div class="swipe-thumb">
                  <i data-lucide="hand-coins" style="width: 17px; height: 17px"></i>
                </div>
              </div>`
      : ""
    }
        <div class="swipe-container compact dual-swipe-container" id="swipeTxDetailDual"
          data-left-tone="${!isTransfer ? "danger" : "neutral"}"
          data-right-tone="${!isTransfer ? "primary" : "danger"}"
          data-no-sheet-drag="true">
          <div class="dual-swipe-fill-left"></div>
          <div class="dual-swipe-fill-right"></div>
          <div class="dual-swipe-labels">
            <span class="dual-swipe-lbl left"><i data-lucide="${!isTransfer ? "trash-2" : "x"}" style="width:13px;height:13px"></i><span data-dual-text>${!isTransfer ? "Xóa GD" : "Đóng"}</span></span>
            <span class="dual-swipe-lbl right"><span data-dual-text>${!isTransfer ? "Chỉnh sửa" : "Xóa GD"}</span><i data-lucide="${!isTransfer ? "pencil" : "trash-2"}" style="width:13px;height:13px"></i></span>
          </div>
          <div class="dual-swipe-status"></div>
          <div class="swipe-thumb dual-swipe-thumb">
            <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
          </div>
        </div>
      `;

  if (typeof openModalSmooth === "function") {
    openModalSmooth(modal);
  } else {
    modal.classList.add("active");
  }
  refreshIcons(modal);
  if (resolvedCoords) {
    initTxDetailMiniMap(tx, resolvedCoords);
  }

  document
    .getElementById("copyTxInfoBtn")
    ?.addEventListener("click", () => {
      const copyText = `${isTransfer ? "Chuyển tiền" : cat.name}: ${isInc ? "+" : "-"}${formatVND(tx.amount)} (${formatDateDisplay(tx.date)}) - Ví: ${wallet.name}${tx.note ? " - " + tx.note : ""}`;
      navigator.clipboard
        .writeText(copyText)
        .then(() => {
          triggerHaptic("success");
          showToast("Đã sao chép thông tin giao dịch!");
        })
        .catch(() => {
          showToast("Không thể sao chép!", true);
        });
    });

  const dupBtn = document.getElementById("duplicateTxBtn");
  if (dupBtn) {
    dupBtn.onclick = () => {
      if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
      else modal.classList.remove("active");
      openTransactionWizard(null, false, {
        step: 3,
        type: tx.type,
        categoryId: tx.categoryId,
        walletId: tx.walletId,
        note: tx.note || "",
        isWork: Boolean(tx.isWork),
        date: getTodayString(),
      });
      State.wizardAmountRaw = String(tx.amount || 0);
      updateWizardAmountDisplay();
      showToast("Đã nhân bản sang phiếu mới!");
    };
  }

  const triggerDeleteTx = () => {
    showConfirmDialog(
      "Xóa giao dịch",
      "Bạn có chắc chắn muốn xóa vĩnh viễn giao dịch này không?",
      async () => {
        await DB.delete("transactions", tx.id);
        State.transactions = State.transactions.filter(
          (t) => t.id !== tx.id,
        );
        if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
        else modal.classList.remove("active");
        showToast("Đã xóa giao dịch!");
        renderAllScreens();
      },
    );
  };

  const swipeSettleDebt = document.getElementById("swipeTxSettleDebt");
  if (swipeSettleDebt && typeof window.attachSlideToConfirm === "function") {
    window.attachSlideToConfirm(swipeSettleDebt, {
      text: `Trượt phải · Đã thu hồi ${formatVND(tx.amount)}`,
      confirmText: "Thả để tạo phiếu thu hồi...",
      doneText: "Đang tất toán...",
      thumbIcon: "hand-coins",
      onConfirm: async () => {
        if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
        else modal.classList.remove("active");
        if (typeof settleDebtTransaction === "function") {
          await settleDebtTransaction(tx.id);
        }
      },
    });
  }

  const swipeTxDual = document.getElementById("swipeTxDetailDual");
  if (swipeTxDual && typeof window.attachDualSlideAction === "function") {
    window.attachDualSlideAction(swipeTxDual, !isTransfer
      ? {
        leftLabel: "Xóa GD",
        leftConfirmText: "Thả để xóa...",
        rightLabel: "Chỉnh sửa",
        rightConfirmText: "Thả để sửa...",
        leftTone: "danger",
        rightTone: "primary",
        onLeft: triggerDeleteTx,
        onRight: () => {
          if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
          else modal.classList.remove("active");
          openTransactionWizard(tx.id, false);
        },
      }
      : {
        leftLabel: "Đóng",
        leftConfirmText: "Thả để đóng",
        rightLabel: "Xóa GD",
        rightConfirmText: "Thả để xóa...",
        leftTone: "neutral",
        rightTone: "danger",
        onLeft: () => {
          if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
          else modal.classList.remove("active");
        },
        onRight: triggerDeleteTx,
      }
    );
  }
}


