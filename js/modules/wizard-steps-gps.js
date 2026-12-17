      function openTransactionWizard(
        existingTxId = null,
        autoLaunchCamera = true,
        defaults = {},
      ) {
        State.editingTxId = existingTxId;
        State._wizardStartedFromChat = Boolean(defaults && defaults.fromChat);
        State.wizardAmountRaw = "0";
        State.wizardReceiptBlob = null;
        State.wizardReceiptDataUrl = null;
        State.wizardLocation = null;
        State.wizardStep = 0; // Đặt về 0 để tránh resetReceiptPreview gọi đúp startLiveCamera
        if (typeof resetWizardCalculator === "function") resetWizardCalculator();
        if (typeof setWizardNumpadCollapsed === "function") setWizardNumpadCollapsed(true);

        const overlay = document.getElementById("txWizardOverlay");
        if (typeof openModalSmooth === "function") {
          openModalSmooth(overlay);
        } else if (overlay) {
          overlay.classList.add("active");
        }

        populateWalletOptions();

        const locInput = document.getElementById("wizardLocationInput");
        const locStatus = document.getElementById("locationStatusText");
        const clearLocBtn = document.getElementById("clearLocationBtn");

        if (existingTxId) {
          // CHẾ ĐỘ CHỈNH SỬA GIAO DỊCH
          const tx = State.transactions.find((t) => t.id === existingTxId);
          if (tx) {
            State.wizardType = tx.type;
            State.wizardAmountRaw = String(tx.amount || 0);
            State.wizardCategoryId = tx.categoryId;
            State.wizardReceiptDataUrl = tx.receipt || null;

            document.getElementById("wizardDateInput").value = tx.date;
            document.getElementById("wizardWalletSelect").value =
              tx.walletId || "w_cash";
            document.getElementById("wizardNoteInput").value = tx.note || "";
            document.getElementById("wizardIsWorkToggle").checked =
              tx.isWork || false;
            const debtToggle = document.getElementById("wizardIsDebtToggle");
            const borrowerRow = document.getElementById("wizardBorrowerRow");
            const borrowerInput = document.getElementById("wizardBorrowerInput");
            if (debtToggle) debtToggle.checked = Boolean(tx.isDebt);
            if (borrowerRow) borrowerRow.style.display = tx.isDebt ? "block" : "none";
            if (borrowerInput) borrowerInput.value = tx.debtorName || "";
            const splitTgl = document.getElementById("wizardSplitToggle");
            const splitPnl = document.getElementById("wizardSplitPanel");
            if (splitTgl) splitTgl.checked = false;
            if (splitPnl) splitPnl.style.display = "none";

            // Vị trí
            if (tx.location) {
              if (typeof tx.location === "object") {
                State.wizardLocation = { ...tx.location };
                if (locInput) locInput.value = tx.location.address || "";
              } else {
                State.wizardLocation = {
                  address: String(tx.location),
                  lat: null,
                  lng: null,
                };
                if (locInput) locInput.value = String(tx.location);
              }
              if (clearLocBtn) clearLocBtn.style.display = "block";
              if (locStatus)
                locStatus.innerHTML =
                  '<span style="color: var(--income); font-weight: 600;">✓ Vị trí đã lưu cho giao dịch này</span>';
            } else {
              if (locInput) locInput.value = "";
              if (clearLocBtn) clearLocBtn.style.display = "none";
              if (locStatus)
                locStatus.innerHTML =
                  '<span>Nhấn "Định vị GPS" để tự động nhận diện tên đường & phường</span>';
            }

            // Ảnh hóa đơn
            if (tx.receipt) {
              const prevFull = document.getElementById("receiptPreviewFull");
              const previewBox = document.getElementById("receiptPreviewBox");
              const liveSection = document.getElementById("cameraLiveSection");
              if (liveSection) liveSection.style.display = "none";
              if (prevFull) {
                prevFull.src = tx.receipt;
                prevFull.style.display = "block";
              }
              if (previewBox) previewBox.style.display = "flex";
            } else {
              resetReceiptPreview();
            }

            updateWizardTypeCards();
            updateWizardAmountDisplay();
            renderWizardCategoryGrid();

            // Chuyển thẳng đến bước 3 để xem và sửa thông tin
            goToWizardStep(3);
          }
        } else {
          // CHẾ ĐỘ TẠO MỚI GIAO DỊCH (ĐỒNG BỘ THEO MÀN HÌNH ĐANG ĐỨNG)
          State.wizardType = defaults.type || "expense";
          State.wizardCategoryId =
            defaults.categoryId ||
            State.categories.find((c) => c.type === State.wizardType)?.id ||
            null;
          document.getElementById("wizardDateInput").value =
            defaults.date || getTodayString();
          document.getElementById("wizardNoteInput").value =
            defaults.note || "";
          document.getElementById("wizardIsWorkToggle").checked =
            defaults.isWork !== undefined
              ? defaults.isWork
              : State.activeTab === "work";
          const debtToggleNew = document.getElementById("wizardIsDebtToggle");
          const borrowerRowNew = document.getElementById("wizardBorrowerRow");
          const borrowerInputNew = document.getElementById("wizardBorrowerInput");
          if (debtToggleNew) debtToggleNew.checked = Boolean(defaults.isDebt);
          if (borrowerRowNew) borrowerRowNew.style.display = defaults.isDebt ? "block" : "none";
          if (borrowerInputNew) borrowerInputNew.value = defaults.debtorName || "";
          const splitTglNew = document.getElementById("wizardSplitToggle");
          const splitPnlNew = document.getElementById("wizardSplitPanel");
          if (splitTglNew) splitTglNew.checked = false;
          if (splitPnlNew) splitPnlNew.style.display = "none";
          const qpTgl = document.getElementById("wizardSaveQuickPresetToggle");
          const qpPrevRow = document.getElementById("wizardQuickPresetPreviewRow");
          if (qpTgl) qpTgl.checked = false;
          if (qpPrevRow) qpPrevRow.style.display = "none";
          if (defaults.walletId) {
            const wSel = document.getElementById("wizardWalletSelect");
            if (wSel) wSel.value = defaults.walletId;
          }
          if (defaults.location && defaults.location.lat != null && defaults.location.lng != null) {
            State.wizardLocation = { ...defaults.location };
            if (locInput) locInput.value = defaults.location.address || "";
            if (clearLocBtn) clearLocBtn.style.display = "block";
            if (locStatus) {
              locStatus.innerHTML =
                '<span style="color: var(--income); font-weight: 600;">✓ Đã chọn vị trí từ Bản đồ</span>';
            }
          } else {
            if (locInput) locInput.value = "";
            if (clearLocBtn) clearLocBtn.style.display = "none";
            if (locStatus) {
              locStatus.innerHTML =
                '<span>Nhấn "Định vị GPS" để tự động nhận diện tên đường & phường</span>';
            }
          }
          resetReceiptPreview();

          updateWizardTypeCards();
          updateWizardAmountDisplay();
          if (typeof renderWizardQuickAmountChips === "function") {
            renderWizardQuickAmountChips();
          }
          renderWizardCategoryGrid();

          // Kích hoạt định vị GPS ngầm chỉ khi chưa chọn vị trí sẵn từ Bản đồ
          if (!(defaults.location && defaults.location.lat != null)) {
            detectCurrentLocation();
          }

          // Bắt đầu từ Bước 1 (Mở camera -> Chọn loại -> Nhập thông tin -> Xem lại)
          goToWizardStep(defaults.step || 1);
        }

        resetSwipeSlider();
        refreshIcons(overlay);
      }

      function closeTransactionWizard() {
        stopLiveCamera();
        const overlay = document.getElementById("txWizardOverlay");
        if (overlay) {
          if (typeof closeModalSmooth === "function") {
            closeModalSmooth(overlay);
          } else {
            overlay.classList.remove("active");
          }
        }
        resetSwipeSlider();
      }

      function goToWizardStep(stepNum) {
        const prevStep = Number(State.wizardStep) || 1;
        State.wizardStep = stepNum;

        // Update Header Title Badge & Progress Dots
        const titleBadge = document.getElementById("wizardStepTitleBadge");
        const navBackBtn = document.getElementById("wizardNavBackBtn");
        const dots = [
          document.getElementById("dotStep1"),
          document.getElementById("dotStep2"),
          document.getElementById("dotStep3"),
          document.getElementById("dotStep4"),
        ];

        dots.forEach((dot, idx) => {
          if (dot) {
            dot.className =
              "wizard-step-dot" + (idx + 1 <= stepNum ? " active" : "");
          }
        });

        const wizardBody = document.getElementById("wizardMainBody");
        if (wizardBody) {
          wizardBody.scrollLeft = 0;
          wizardBody.scrollTop = 0;
        }
        if (navBackBtn) {
          navBackBtn.style.visibility = stepNum === 1 ? "hidden" : "visible";
          navBackBtn.style.pointerEvents = stepNum === 1 ? "none" : "auto";
        }

        // Bước 1..4 đều hiển thị trong cùng System Bottom-Sheet Modal
        if (stepNum === 1) {
          if (titleBadge) titleBadge.textContent = "BƯỚC 1 / 4 · QUÉT HÓA ĐƠN";
          const shutterLbl = document.getElementById("cameraShutterLbl");
          const skipLbl = document.getElementById("step1SkipBtnLabel");
          if (shutterLbl) shutterLbl.textContent = State.wizardReceiptDataUrl ? "Chụp lại" : "Chụp ảnh";
          if (skipLbl) skipLbl.textContent = State.wizardReceiptDataUrl ? "Tiếp tục" : "Bỏ qua";
          if (!State.wizardReceiptDataUrl) {
            startLiveCamera();
          }
        } else {
          stopLiveCamera();
        }

        if (stepNum === 2) {
          if (titleBadge) titleBadge.textContent = "BƯỚC 2 / 4 · CHỌN LOẠI";
          updateWizardTypeCards();
          document.getElementById("wizardStep2DualSwipe")?._dualSlideController?.reset();
        } else if (stepNum === 3) {
          if (titleBadge) titleBadge.textContent = "BƯỚC 3 / 4 · NHẬP THÔNG TIN";
          updateWizardTypeCards();
          updateWizardAmountDisplay();
          if (typeof renderWizardQuickAmountChips === "function") {
            renderWizardQuickAmountChips();
          }
          renderWizardCategoryGrid();
          const step3Status = document.getElementById("step3ReceiptStatusText");
          if (step3Status) {
            step3Status.textContent = State.wizardReceiptDataUrl
              ? "Đã đính kèm ảnh"
              : "Chưa có ảnh";
          }
          document.getElementById("wizardStep3DualSwipe")?._dualSlideController?.reset();
        } else if (stepNum === 4) {
          if (titleBadge) titleBadge.textContent = "BƯỚC 4 / 4 · XEM LẠI";
          populateWizardReviewCard();
          resetSwipeSlider();
        }

        // Horizontal slide step transition using Anime.js
        const slideDir = stepNum >= prevStep ? 1 : -1;
        const views = [
          document.getElementById("wizardStep1"),
          document.getElementById("wizardStep2"),
          document.getElementById("wizardStep3"),
          document.getElementById("wizardStep4"),
        ];

        views.forEach((v, idx) => {
          if (!v) return;
          if (idx + 1 === stepNum) {
            v.classList.add("active");
            v.style.display = "flex";
            v.scrollLeft = 0;
            if (wizardBody) wizardBody.scrollLeft = 0;
            if (window.anime) {
              anime({
                targets: v,
                opacity: [0, 1],
                translateX: stepNum === prevStep ? [0, 0] : [slideDir * 28, 0],
                translateY: [4, 0],
                duration: 210,
                easing: "easeOutCubic",
              });
            }
          } else {
            v.classList.remove("active");
            v.style.display = "none";
          }
        });

        const wizOv = document.getElementById("txWizardOverlay");
        const sheetBox = document.getElementById("wizardSheetBox");
        if (
          wizOv?.classList.contains("active") &&
          sheetBox &&
          sheetBox.dataset.sheetDetent !== "full" &&
          typeof window.FinMasterMotion?.snapBack === "function"
        ) {
          requestAnimationFrame(() => {
            window.FinMasterMotion.snapBack(wizOv, sheetBox, "mid");
          });
        }

        lucide.createIcons();
      }

      /* ĐỊNH VỊ VỊ TRÍ GIAO DỊCH: TỰ ĐỘNG NHẬN DIỆN TÊN ĐƯỜNG + TÊN PHƯỜNG */
      window.reverseGeocodeVietnamese = reverseGeocodeVietnamese;
      async function reverseGeocodeVietnamese(lat, lng) {
        // 1. Dùng OpenStreetMap Nominatim tiếng Việt
        try {
          const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=vi`;
          const res = await fetch(url, {
            headers: { Accept: "application/json" },
          });
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};

            // Tên đường (road / pedestrian / street)
            let road =
              addr.road ||
              addr.pedestrian ||
              addr.street ||
              addr.highway ||
              addr.path ||
              addr.footway ||
              "";

            // Tên phường / Xã / Thị trấn (suburb / quarter / neighbourhood)
            let ward =
              addr.suburb ||
              addr.quarter ||
              addr.neighbourhood ||
              addr.village ||
              addr.hamlet ||
              addr.town ||
              "";

            // Quận / Huyện
            let district =
              addr.city_district || addr.district || addr.county || "";

            // Tỉnh / Thành phố
            let city = addr.city || addr.province || addr.state || "";

            // Chuẩn hóa tiền tố tên đường tiếng Việt
            if (road) {
              road = road.trim();
              const lowerRoad = road.toLowerCase();
              if (
                !lowerRoad.startsWith("đường") &&
                !lowerRoad.startsWith("phố") &&
                !lowerRoad.startsWith("hẻm") &&
                !lowerRoad.startsWith("ngõ") &&
                !lowerRoad.startsWith("đại lộ") &&
                !lowerRoad.startsWith("ql")
              ) {
                road = "Đường " + road;
              }
            }

            // Chuẩn hóa tiền tố tên phường tiếng Việt
            if (ward) {
              ward = ward.trim();
              const lowerWard = ward.toLowerCase();
              if (
                !lowerWard.startsWith("phường") &&
                !lowerWard.startsWith("xã") &&
                !lowerWard.startsWith("thị trấn")
              ) {
                ward = "Phường " + ward;
              }
            }

            let formatted = "";
            if (road && ward) {
              formatted = `${road}, ${ward}`;
            } else if (road && district) {
              formatted = `${road}, ${district}`;
            } else if (ward && district) {
              formatted = `${ward}, ${district}`;
            } else if (road) {
              formatted = road;
            } else if (ward) {
              formatted = ward;
            } else if (data.display_name) {
              const parts = data.display_name.split(",").map((p) => p.trim());
              formatted = parts.slice(0, 2).join(", ");
            } else {
              formatted = `Tọa độ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            }

            return { address: formatted, road, ward, district, city };
          }
        } catch (err) {
          console.warn(
            "Nominatim reverse geocode failed, trying fallback:",
            err,
          );
        }

        // 2. Dự phòng: BigDataCloud Reverse Geocoding Client API
        try {
          const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=vi`;
          const bdcRes = await fetch(bdcUrl);
          if (bdcRes.ok) {
            const bdcData = await bdcRes.json();
            const locality = bdcData.locality || "";
            const city = bdcData.city || bdcData.principalSubdivision || "";
            let ward = locality;
            if (
              ward &&
              !ward.toLowerCase().startsWith("phường") &&
              !ward.toLowerCase().startsWith("xã")
            ) {
              ward = "Phường " + ward;
            }
            const formatted = ward
              ? city
                ? `${ward}, ${city}`
                : ward
              : `Tọa độ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            return { address: formatted, road: "", ward, district: city, city };
          }
        } catch (err2) {
          console.warn("BigDataCloud reverse geocode failed:", err2);
        }

        return {
          address: `Tọa độ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          road: "",
          ward: "",
          district: "",
          city: "",
        };
      }

      async function detectCurrentLocation() {
        const btn = document.getElementById("detectLocationBtn");
        const locInput = document.getElementById("wizardLocationInput");
        const locStatus = document.getElementById("locationStatusText");
        const clearBtn = document.getElementById("clearLocationBtn");

        if (!navigator.geolocation) {
          showToast("Trình duyệt không hỗ trợ định vị GPS!", true);
          if (locStatus)
            locStatus.innerHTML =
              '<span style="color: var(--expense);">Trình duyệt không hỗ trợ Geolocation.</span>';
          return;
        }

        if (btn) {
          btn.disabled = true;
          btn.innerHTML =
            '<i data-lucide="loader-2" class="spin" style="width: 10px; height: 10px;"></i> Dò...';
        }
        if (locStatus) {
          locStatus.innerHTML =
            '<span style="color: var(--mint); display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="crosshair" style="width: 12px; height: 12px;"></i> Đang kết nối vệ tinh GPS...</span>';
        }
        lucide.createIcons();

        const geoOptions = {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 10000,
        };

        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            if (locStatus) {
              locStatus.innerHTML =
                '<span style="color: var(--mint); display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="map-pin" style="width: 12px; height: 12px;"></i> Đang nhận diện tên đường & phường...</span>';
              lucide.createIcons();
            }

            try {
              const locResult = await reverseGeocodeVietnamese(lat, lng);
              const matchedPlace =
                typeof findMatchingSavedPlace === "function"
                  ? findMatchingSavedPlace(lat, lng)
                  : null;
              const displayAddr = matchedPlace
                ? `⭐ ${matchedPlace.name} (${locResult.address})`
                : locResult.address;
              State.wizardLocation = {
                address: displayAddr,
                road: locResult.road,
                ward: locResult.ward,
                district: locResult.district,
                city: locResult.city,
                lat: lat,
                lng: lng,
                savedPlaceId: matchedPlace?.id || null,
              };

              if (locInput) locInput.value = displayAddr;
              if (clearBtn) clearBtn.style.display = "block";
              if (matchedPlace && !State.editingTxId) {
                if (matchedPlace.defaultCategoryId) {
                  State.wizardCategoryId = matchedPlace.defaultCategoryId;
                  if (typeof renderWizardCategoryGrid === "function") renderWizardCategoryGrid();
                }
                const workCb = document.getElementById("wizardIsWorkToggle");
                if (workCb && matchedPlace.isWork) workCb.checked = true;
              }
              if (locStatus) {
                locStatus.innerHTML = matchedPlace
                  ? `<span style="color: #d97706; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="star" style="width: 12px; height: 12px;"></i> Đã nhận diện điểm quen: ${matchedPlace.name}</span>`
                  : `<span style="color: var(--income); font-weight: 700; display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="check-circle" style="width: 12px; height: 12px;"></i> Đã định vị: ${locResult.address}</span>`;
              }

              showToast(matchedPlace ? `⭐ Nhận diện địa điểm: ${matchedPlace.name}` : `Đã định vị: ${locResult.address}`);
            } catch (err) {
              console.error("Geocoding error:", err);
              const fallbackAddr = `Tọa độ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
              State.wizardLocation = { address: fallbackAddr, lat, lng };
              if (locInput) locInput.value = fallbackAddr;
              if (clearBtn) clearBtn.style.display = "block";
              if (locStatus) {
                locStatus.innerHTML = `<span style="color: var(--text-secondary);">Đã lấy tọa độ (${lat.toFixed(4)}, ${lng.toFixed(4)}). Bạn có thể nhập thêm tên đường & phường.</span>`;
              }
            } finally {
              if (btn) {
                btn.disabled = false;
                btn.innerHTML =
                  '<i data-lucide="crosshair" style="width: 10px; height: 10px;"></i> GPS';
              }
              lucide.createIcons();
            }
          },
          (error) => {
            console.warn("Geolocation error:", error);
            if (btn) {
              btn.disabled = false;
              btn.innerHTML =
                '<i data-lucide="crosshair" style="width: 10px; height: 10px;"></i> GPS';
            }

            let errMsg = "Không thể lấy vị trí GPS!";
            if (error.code === 1)
              errMsg = "Vui lòng cấp quyền truy cập vị trí cho trình duyệt!";
            else if (error.code === 2)
              errMsg = "Không xác định được vị trí GPS hiện tại!";
            else if (error.code === 3)
              errMsg = "Quá thời gian kết nối GPS, vui lòng thử lại!";

            showToast(errMsg, true);
            if (locStatus) {
              locStatus.innerHTML = `<span style="color: var(--expense);">${errMsg} Bạn có thể nhập tay địa chỉ bên trên.</span>`;
            }
            lucide.createIcons();
          },
          geoOptions,
        );
      }

