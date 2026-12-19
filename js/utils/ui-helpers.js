      function triggerMoneyFlyAnimation(type, categoryObj) {
        const count = 14;
        const startX = window.innerWidth / 2;
        const startY = window.innerHeight * 0.68;

        let targetX = window.innerWidth / 2;
        let targetY = 65; // Header balance position
        if (type === "expense") {
          targetY = window.innerHeight * 0.82; // Downward into category
        }

        for (let i = 0; i < count; i++) {
          const coin = document.createElement("div");
          coin.className = "flying-coin-element";
          coin.textContent = type === "income" ? "🪙" : "💸";
          coin.style.left = `${startX + (Math.random() - 0.5) * 50}px`;
          coin.style.top = `${startY + (Math.random() - 0.5) * 35}px`;
          coin.style.opacity = "1";
          document.body.appendChild(coin);

          const angle = (Math.PI * 2 * i) / count;
          const scatterDist = 45 + Math.random() * 65;
          const midX = startX + Math.cos(angle) * scatterDist;
          const midY =
            startY +
            Math.sin(angle) * scatterDist -
            (type === "income" ? 35 : 0);

          if (window.anime) {
            anime({
              targets: coin,
              left: [
                { value: midX, duration: 240, easing: "easeOutQuad" },
                {
                  value: targetX + (Math.random() - 0.5) * 60,
                  duration: 560,
                  easing: "easeInCubic",
                },
              ],
              top: [
                { value: midY, duration: 240, easing: "easeOutQuad" },
                {
                  value: targetY + (Math.random() - 0.5) * 35,
                  duration: 560,
                  easing: "easeInCubic",
                },
              ],
              scale: [
                { value: 1.35, duration: 240 },
                { value: 0.25, duration: 560 },
              ],
              opacity: [
                { value: 1, duration: 600 },
                { value: 0, duration: 200 },
              ],
              rotate: { value: (Math.random() - 0.5) * 720, duration: 800 },
              complete: () => {
                coin.remove();
              },
            });
          } else {
            setTimeout(() => coin.remove(), 750);
          }
        }
      }
      window.triggerMoneyFlyAnimation = triggerMoneyFlyAnimation;

      /* Branded Splash Screen -> Skeleton Screen Handoff */
      window._splashBootAt = Date.now();
      window._skeletonShownAt = Date.now();
      let _skeletonHideTimer = null;
      let _splashHideTimer = null;
      let _pendingSkeletonHideMs = null;

      function dismissSplashScreen() {
        const splash = document.getElementById("appSplashScreen");
        if (!splash || splash.classList.contains("hidden")) return;
        splash.classList.add("hidden");
        window._skeletonShownAt = Date.now();
        setTimeout(() => {
          if (splash.classList.contains("hidden")) {
            splash.style.display = "none";
          }
        }, 380);
        if (_pendingSkeletonHideMs !== null) {
          const waitMs = _pendingSkeletonHideMs;
          _pendingSkeletonHideMs = null;
          hideAppSkeleton(waitMs);
        }
      }

      function initSplashScreen() {
        window._splashBootAt = Date.now();
        const splash = document.getElementById("appSplashScreen");
        if (splash) {
          splash.style.display = "flex";
          splash.style.opacity = "";
          splash.classList.remove("hidden");
        }
        checkPasscodeOnLaunch();
        clearTimeout(_splashHideTimer);
        _splashHideTimer = setTimeout(dismissSplashScreen, 700);
        setTimeout(() => {
          dismissSplashScreen();
          hideAppSkeleton(0);
        }, 3200);
      }

      function showAppSkeleton() {
        clearTimeout(_skeletonHideTimer);
        _pendingSkeletonHideMs = null;
        window._skeletonShownAt = Date.now();
        const sk = document.getElementById("appSkeletonOverlay");
        if (sk) {
          sk.style.display = "";
          sk.classList.remove("is-hidden");
        }
      }

      function hideAppSkeleton(minVisibleMs = 680) {
        const sk = document.getElementById("appSkeletonOverlay");
        if (!sk) return;
        const splash = document.getElementById("appSplashScreen");
        if (
          minVisibleMs > 0 &&
          splash &&
          splash.style.display !== "none" &&
          !splash.classList.contains("hidden")
        ) {
          _pendingSkeletonHideMs = minVisibleMs;
          return;
        }
        clearTimeout(_skeletonHideTimer);
        const elapsed = Date.now() - (window._skeletonShownAt || Date.now());
        const wait = Math.max(0, minVisibleMs - elapsed);
        _skeletonHideTimer = setTimeout(() => {
          sk.classList.add("is-hidden");
          setTimeout(() => {
            if (sk.classList.contains("is-hidden")) {
              sk.style.display = "none";
            }
          }, 320);
        }, wait);
      }

      function renderSkeletonList(container, count = 4) {
        if (!container) return;
        let html = "";
        for (let i = 0; i < count; i++) {
          html += `
            <div class="skeleton-list-row">
              <div style="display:flex;align-items:center;gap:10px;flex:1;">
                <div class="skeleton-shimmer" style="width:36px;height:36px;border-radius:10px;flex-shrink:0"></div>
                <div style="flex:1;">
                  <div class="skeleton-line skeleton-shimmer" style="width:${52 + ((i * 13) % 28)}%"></div>
                  <div class="skeleton-line skeleton-shimmer" style="width:${32 + ((i * 11) % 24)}%;margin-bottom:0"></div>
                </div>
              </div>
              <div class="skeleton-shimmer" style="width:60px;height:13px;border-radius:99px"></div>
            </div>
          `;
        }
        container.innerHTML = html;
      }

      window.showAppSkeleton = showAppSkeleton;
      window.hideAppSkeleton = hideAppSkeleton;
      window.renderSkeletonList = renderSkeletonList;


      /* Quick Note Preset Chips in Wizard Step 3 */
      window.setWizardQuickNote = (noteText) => {
        const input = document.getElementById("wizardNoteInput");
        if (!input) return;
        input.value = noteText;
        triggerHaptic("light");
        showToast(`Ghi chú: ${noteText}`);
      };

      /* Transactions Quick Filter Chips */
      window.setTxQuickChipFilter = (
        filterType,
        minAmt = null,
        maxAmt = null,
      ) => {
        triggerHaptic("light");
        if (!State.txFilterConfig) {
          State.txFilterConfig = {
            sort: "date_desc",
            type: "all",
            categoryId: "all",
            walletId: "all",
            period: "all",
            customStart: null,
            customEnd: null,
            minAmount: null,
            maxAmount: null,
            hasReceipt: false,
            hasLocation: false,
          };
        }
        if (filterType === "all") {
          State.txFilterConfig.type = "all";
          State.txFilterConfig.minAmount = null;
          State.txFilterConfig.maxAmount = null;
        } else if (
          filterType === "expense" ||
          filterType === "income" ||
          filterType === "work" ||
          filterType === "debt"
        ) {
          State.txFilterConfig.type = filterType;
          State.txFilterConfig.minAmount = null;
          State.txFilterConfig.maxAmount = null;
        } else if (filterType === "range") {
          State.txFilterConfig.minAmount = minAmt;
          State.txFilterConfig.maxAmount = maxAmt;
        }
        renderTransactionsScreen();
        document
          .querySelectorAll("#txQuickFilterChipsBar .tx-quick-chip")
          .forEach((c) => {
            const isMatch =
              c.dataset.qfilter === filterType &&
              (filterType !== "range" ||
                (c.dataset.qmin == minAmt && c.dataset.qmax == maxAmt));
            c.classList.toggle("active", isMatch);
          });
      };

      /* Daily Financial Spending Pulse (Hôm nay) */
      function renderTodaySpendingPulse() {
        const expenseEl = document.getElementById("overviewTodayExpense");
        const badgeEl = document.getElementById("overviewTodayStatusBadge");
        const countEl = document.getElementById("overviewTodayCount");
        if (!expenseEl || !badgeEl || !countEl) return;

        const todayStr = getTodayString();
        const todayExpenseTxs = State.transactions.filter(
          (t) => t.date === todayStr && t.type === "expense",
        );
        const todayExpense = todayExpenseTxs.reduce(
          (sum, t) => sum + (Number(t.amount) || 0),
          0,
        );
        const count = todayExpenseTxs.length;

        expenseEl.textContent =
          todayExpense > 0 ? "-" + formatVND(todayExpense) : "0 ₫";
        expenseEl.style.color =
          todayExpense > 0 ? "var(--expense)" : "var(--text-primary)";
        countEl.textContent = `${count} khoản chi`;

        // Monthly benchmark
        const thisMonthPrefix = todayStr.slice(0, 7);
        const monthExpenseTxs = State.transactions.filter(
          (t) => t.date.startsWith(thisMonthPrefix) && t.type === "expense",
        );
        const monthTotalExp = monthExpenseTxs.reduce(
          (sum, t) => sum + (Number(t.amount) || 0),
          0,
        );
        const dayNum = parseInt(todayStr.split("-")[2], 10) || 1;
        const avgDaily = dayNum > 0 ? Math.round(monthTotalExp / dayNum) : 0;

        if (todayExpense === 0) {
          badgeEl.textContent = "Chưa chi tiêu";
          badgeEl.style.background = "var(--income-bg)";
          badgeEl.style.color = "var(--income)";
        } else if (avgDaily > 0 && todayExpense <= avgDaily) {
          badgeEl.textContent = "Chi tiêu tốt (Dưới TB)";
          badgeEl.style.background = "var(--income-bg)";
          badgeEl.style.color = "var(--income)";
        } else if (avgDaily > 0 && todayExpense <= avgDaily * 1.3) {
          badgeEl.textContent = "Chi vừa phải";
          badgeEl.style.background = "var(--warning-bg)";
          badgeEl.style.color = "var(--warning)";
        } else {
          badgeEl.textContent = "Chi nhiều (Vượt TB)";
          badgeEl.style.background = "var(--expense-bg)";
          badgeEl.style.color = "var(--expense)";
        }
      }

      /* Anime.js Smooth Odometer Rolling Count-Up */
      function animateCountUp(element, endVal, prefix = "", suffix = " ₫") {
        if (!element) return;
        const numSpan = element.querySelector ? element.querySelector(".num") : null;
        const targetEl = numSpan || element;
        const startVal = parseVNDInput(targetEl.textContent) || 0;
        const targetVal = Number(endVal) || 0;
        if (startVal === targetVal || typeof anime === "undefined") {
          if (numSpan) {
            numSpan.textContent = formatNumberOnly(targetVal);
          } else {
            targetEl.textContent = prefix + formatNumberOnly(targetVal) + suffix;
          }
          return;
        }
        const dirClass = targetVal >= startVal ? "odometer-up" : "odometer-down";
        targetEl.classList.remove("odometer-up", "odometer-down", "odometer-settle");
        targetEl.classList.add(dirClass);
        const obj = { val: startVal };
        anime({
          targets: obj,
          val: targetVal,
          round: 1,
          easing: "easeOutExpo",
          duration: 540,
          update: () => {
            if (numSpan) {
              numSpan.textContent = formatNumberOnly(obj.val);
            } else {
              targetEl.textContent = prefix + formatNumberOnly(obj.val) + suffix;
            }
          },
          complete: () => {
            targetEl.classList.remove(dirClass);
            targetEl.classList.add("odometer-settle");
            setTimeout(() => targetEl.classList.remove("odometer-settle"), 260);
          },
        });
      }

      function showToast(message, isError = false, undoAction = null) {
        if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
          SoundEngine.play("notify");
        }
        if (typeof triggerHaptic === "function") {
          triggerHaptic(isError ? "error" : "selection");
        }
        const container = document.getElementById("toastContainer");
        if (!container) return;
        const hasUndo = typeof undoAction === "function";
        const durationMs = hasUndo ? 5000 : 2800;
        const toast = document.createElement("div");
        toast.className = `toast-pill ${isError ? "error" : ""} ${hasUndo ? "has-undo" : ""}`.trim();

        const undoBtnHtml = hasUndo
          ? `<button type="button" class="toast-undo-btn"><i data-lucide="rotate-ccw" style="width:12px;height:12px"></i>Hoàn tác</button><div class="toast-undo-progress"><span style="animation-duration:${durationMs}ms"></span></div>`
          : "";

        toast.innerHTML = `
        <i data-lucide="${isError ? "alert-circle" : "check-circle"}" style="width: 17px; height: 17px; flex-shrink: 0;"></i>
        <span style="flex:1;min-width:0">${message}</span>
        ${undoBtnHtml}
      `;
        container.appendChild(toast);
        if (typeof refreshIcons === "function") refreshIcons(toast);
        else if (window.lucide?.createIcons) lucide.createIcons();

        if (hasUndo) {
          const btn = toast.querySelector(".toast-undo-btn");
          if (btn) {
            btn.addEventListener("click", async (e) => {
              e.stopPropagation();
              if (typeof triggerHaptic === "function") triggerHaptic("success");
              toast.classList.add("dismissing");
              setTimeout(() => toast.remove(), 240);
              await undoAction();
            });
          }
        }

        setTimeout(() => {
          if (toast.isConnected) {
            toast.classList.add("dismissing");
            setTimeout(() => toast.remove(), 320);
          }
        }, durationMs);
      }

      /**
       * Universal Slide-to-Confirm Controller (Left -> Right)
       * Attaches drag-to-confirm interaction to any .swipe-container
       * @param {string|HTMLElement} containerOrId - Container ID or element
       * @param {Object} options - Configuration options
       */
      function attachSlideToConfirm(containerOrId, options = {}) {
        const container = typeof containerOrId === "string" ? document.getElementById(containerOrId) : containerOrId;
        if (!container) return null;

        if (container._slideCleanup) {
          container._slideCleanup();
        }

        container.setAttribute("data-no-sheet-drag", "true");

        const defaultText = options.text || "Trượt để xác nhận";
        const confirmText = options.confirmText || "Thả để xác nhận...";
        const doneText = options.doneText || "Đang xử lý...";
        const onConfirm = options.onConfirm || (() => {});
        const threshold = options.threshold || 0.88;

        const trackFill = container.querySelector(".swipe-track-fill");
        const textEl = container.querySelector(".swipe-text");
        const thumb = container.querySelector(".swipe-thumb");
        const thumbIcon = thumb ? thumb.querySelector("[data-lucide]") : null;

        if (!trackFill || !textEl || !thumb) return null;

        let isDragging = false;
        let startX = 0;
        let currentX = 0;
        let maxDrag = 0;
        let isSubmitting = false;
        let lockSignaled = false;

        function reset() {
          currentX = 0;
          isDragging = false;
          isSubmitting = false;
          lockSignaled = false;
          container.classList.remove("is-ready");
          thumb.classList.add("springing");
          trackFill.classList.add("springing");
          thumb.style.transform = "translate3d(0px, 0, 0)";
          trackFill.style.width = "0px";
          textEl.textContent = defaultText;

          if (thumbIcon && options.thumbIcon) {
            thumbIcon.setAttribute("data-lucide", options.thumbIcon);
            if (window.lucide && lucide.createIcons) lucide.createIcons();
          }

          setTimeout(() => {
            thumb.classList.remove("springing");
            trackFill.classList.remove("springing");
          }, 350);
        }

        const onPointerDown = (e) => {
          if (isSubmitting || (e.pointerType === "mouse" && e.button !== 0)) return;
          isDragging = true;
          startX = e.clientX;
          currentX = 0;
          lockSignaled = false;
          const containerWidth = container.clientWidth || 280;
          const thumbWidth = thumb.clientWidth || 38;
          maxDrag = Math.max(10, containerWidth - thumbWidth - 10);

          try {
            thumb.setPointerCapture(e.pointerId);
          } catch (err) {}

          thumb.classList.remove("springing");
          trackFill.classList.remove("springing");
        };

        const onPointerMove = (e) => {
          if (!isDragging || isSubmitting) return;
          const deltaX = e.clientX - startX;
          currentX = Math.max(0, Math.min(deltaX, maxDrag));

          thumb.style.transform = `translate3d(${currentX}px, 0, 0)`;
          trackFill.style.width = `${currentX + (thumb.clientWidth || 38)}px`;

          const progress = maxDrag > 0 ? currentX / maxDrag : 0;
          const ready = progress >= threshold;
          container.classList.toggle("is-ready", ready);
          if (ready && !lockSignaled) {
            lockSignaled = true;
            if (typeof triggerHaptic === "function") triggerHaptic("light");
          } else if (!ready) {
            lockSignaled = false;
          }
          textEl.textContent = progress >= 0.78 ? confirmText : defaultText;
        };

        const onPointerUp = async (e) => {
          if (!isDragging || isSubmitting) return;
          isDragging = false;

          try {
            thumb.releasePointerCapture(e.pointerId);
          } catch (err) {}

          const progress = maxDrag > 0 ? currentX / maxDrag : 0;

          if (progress >= threshold) {
            const formEl = options.formId
              ? document.getElementById(options.formId)
              : container.closest("form");
            if (formEl && typeof formEl.reportValidity === "function" && !formEl.reportValidity()) {
              reset();
              return;
            }

            isSubmitting = true;
            thumb.style.transform = `translate3d(${maxDrag}px, 0, 0)`;
            trackFill.style.width = "100%";
            textEl.textContent = doneText;

            if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
              SoundEngine.play(container.classList.contains("danger-swipe") ? "delete" : "success");
            }
            if (typeof triggerHaptic === "function") {
              triggerHaptic("heavy");
            }

            try {
              await onConfirm();
            } catch (err) {
              console.error("Lỗi thực thi xác nhận thanh trượt:", err);
            } finally {
              setTimeout(reset, 400);
            }
          } else {
            if (typeof triggerHaptic === "function" && progress > 0.3) {
              triggerHaptic("light");
            }
            reset();
          }
        };

        const onPointerCancel = () => {
          if (isDragging) reset();
        };

        thumb.addEventListener("pointerdown", onPointerDown);
        thumb.addEventListener("pointermove", onPointerMove);
        thumb.addEventListener("pointerup", onPointerUp);
        thumb.addEventListener("pointercancel", onPointerCancel);

        container._slideCleanup = () => {
          thumb.removeEventListener("pointerdown", onPointerDown);
          thumb.removeEventListener("pointermove", onPointerMove);
          thumb.removeEventListener("pointerup", onPointerUp);
          thumb.removeEventListener("pointercancel", onPointerCancel);
        };
        container._slideController = { reset };

        return container._slideController;
      }
      window.attachSlideToConfirm = attachSlideToConfirm;

      /**
       * Universal Dual-Direction Center Slide Controller
       * Center thumb drags LEFT (Action 1) or RIGHT (Action 2) and triggers on release past threshold
       */
      function attachDualSlideAction(containerOrId, options = {}) {
        const container = typeof containerOrId === "string" ? document.getElementById(containerOrId) : containerOrId;
        if (!container) return null;

        if (container._dualSlideCleanup) {
          container._dualSlideCleanup();
        }

        container.setAttribute("data-no-sheet-drag", "true");

        const leftLabel = options.leftLabel || "Hủy";
        const rightLabel = options.rightLabel || "Xác nhận";
        const leftConfirmText = options.leftConfirmText || `Thả để ${leftLabel.toLowerCase()}`;
        const rightConfirmText = options.rightConfirmText || `Thả để ${rightLabel.toLowerCase()}`;
        const onLeft = options.onLeft || (() => {});
        const onRight = options.onRight || (() => {});
        const threshold = options.threshold || 0.80;

        const fillLeft = container.querySelector(".dual-swipe-fill-left");
        const fillRight = container.querySelector(".dual-swipe-fill-right");
        const labelsEl = container.querySelector(".dual-swipe-labels");
        const statusEl = container.querySelector(".dual-swipe-status");
        const thumb = container.querySelector(".dual-swipe-thumb");
        const leftLblEl = container.querySelector(".dual-swipe-lbl.left");
        const rightLblEl = container.querySelector(".dual-swipe-lbl.right");

        if (!fillLeft || !fillRight || !thumb) return null;

        if (options.leftLabel && leftLblEl) {
          const textNode = leftLblEl.querySelector("[data-dual-text]");
          if (textNode) textNode.textContent = leftLabel;
        }
        if (options.rightLabel && rightLblEl) {
          const textNode = rightLblEl.querySelector("[data-dual-text]");
          if (textNode) textNode.textContent = rightLabel;
        }
        if (options.leftTone) container.dataset.leftTone = options.leftTone;
        if (options.rightTone) container.dataset.rightTone = options.rightTone;

        let isDragging = false;
        let startX = 0;
        let offsetX = 0;
        let halfMaxDrag = 90;
        let isSubmitting = false;
        let signaledSide = null;

        function reset() {
          offsetX = 0;
          isDragging = false;
          isSubmitting = false;
          signaledSide = null;
          container.classList.remove("is-dragging", "is-ready-left", "is-ready-right");
          thumb.classList.add("springing");
          fillLeft.classList.add("springing");
          fillRight.classList.add("springing");
          thumb.style.transform = "translate3d(0px, 0, 0)";
          fillLeft.style.width = "0px";
          fillRight.style.width = "0px";
          if (labelsEl) labelsEl.style.opacity = "";
          if (statusEl) {
            statusEl.textContent = "";
            statusEl.style.opacity = "0";
          }
          setTimeout(() => {
            thumb.classList.remove("springing");
            fillLeft.classList.remove("springing");
            fillRight.classList.remove("springing");
          }, 340);
        }

        const onPointerDown = (e) => {
          if (isSubmitting || (e.pointerType === "mouse" && e.button !== 0)) return;
          isDragging = true;
          startX = e.clientX;
          offsetX = 0;
          signaledSide = null;
          const cw = container.clientWidth || 300;
          const tw = thumb.clientWidth || 40;
          halfMaxDrag = Math.max(28, (cw - tw) / 2 - 5);

          try {
            thumb.setPointerCapture(e.pointerId);
          } catch (_) {}

          container.classList.add("is-dragging");
          thumb.classList.remove("springing");
          fillLeft.classList.remove("springing");
          fillRight.classList.remove("springing");
        };

        const onPointerMove = (e) => {
          if (!isDragging || isSubmitting) return;
          const dx = e.clientX - startX;
          offsetX = Math.max(-halfMaxDrag, Math.min(halfMaxDrag, dx));
          const thumbW = thumb.clientWidth || 40;

          thumb.style.transform = `translate3d(${offsetX}px, 0, 0)`;

          const ratio = halfMaxDrag > 0 ? Math.abs(offsetX) / halfMaxDrag : 0;
          if (labelsEl) {
            labelsEl.style.opacity = String(Math.max(0.08, 1 - ratio * 1.4));
          }

          if (offsetX < -4) {
            fillRight.style.width = "0px";
            fillLeft.style.width = `${Math.abs(offsetX) + thumbW * 0.52}px`;
            const ready = ratio >= threshold;
            container.classList.toggle("is-ready-left", ready);
            container.classList.remove("is-ready-right");
            if (statusEl) {
              statusEl.textContent = ready ? leftConfirmText : `◀ ${leftLabel}`;
              statusEl.style.opacity = "1";
              statusEl.dataset.side = "left";
            }
            if (ready && signaledSide !== "left") {
              signaledSide = "left";
              if (typeof triggerHaptic === "function") triggerHaptic("light");
            } else if (!ready) {
              signaledSide = null;
            }
          } else if (offsetX > 4) {
            fillLeft.style.width = "0px";
            fillRight.style.width = `${offsetX + thumbW * 0.52}px`;
            const ready = ratio >= threshold;
            container.classList.toggle("is-ready-right", ready);
            container.classList.remove("is-ready-left");
            if (statusEl) {
              statusEl.textContent = ready ? rightConfirmText : `${rightLabel} ▶`;
              statusEl.style.opacity = "1";
              statusEl.dataset.side = "right";
            }
            if (ready && signaledSide !== "right") {
              signaledSide = "right";
              if (typeof triggerHaptic === "function") triggerHaptic("light");
            } else if (!ready) {
              signaledSide = null;
            }
          } else {
            fillLeft.style.width = "0px";
            fillRight.style.width = "0px";
            container.classList.remove("is-ready-left", "is-ready-right");
            if (statusEl) statusEl.style.opacity = "0";
            signaledSide = null;
          }
        };

        const finishDrag = async (e) => {
          if (!isDragging || isSubmitting) return;
          isDragging = false;
          try {
            if (e && e.pointerId !== undefined) thumb.releasePointerCapture(e.pointerId);
          } catch (_) {}

          const ratio = halfMaxDrag > 0 ? Math.abs(offsetX) / halfMaxDrag : 0;

          if (offsetX > 0 && ratio >= threshold) {
            const formEl = options.formId
              ? document.getElementById(options.formId)
              : container.closest("form");
            if (formEl && typeof formEl.reportValidity === "function" && !formEl.reportValidity()) {
              reset();
              return;
            }

            isSubmitting = true;
            thumb.style.transform = `translate3d(${halfMaxDrag}px, 0, 0)`;
            fillRight.style.width = "54%";
            if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
              SoundEngine.play(container.dataset.rightTone === "danger" ? "delete" : "success");
            }
            if (typeof triggerHaptic === "function") triggerHaptic("heavy");
            try {
              await onRight();
            } catch (err) {
              console.error("Dual slide right error:", err);
            } finally {
              setTimeout(reset, 360);
            }
          } else if (offsetX < 0 && ratio >= threshold) {
            isSubmitting = true;
            thumb.style.transform = `translate3d(${-halfMaxDrag}px, 0, 0)`;
            fillLeft.style.width = "54%";
            if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
              SoundEngine.play(container.dataset.leftTone === "danger" ? "delete" : "click");
            }
            if (typeof triggerHaptic === "function") triggerHaptic("medium");
            try {
              await onLeft();
            } catch (err) {
              console.error("Dual slide left error:", err);
            } finally {
              setTimeout(reset, 360);
            }
          } else {
            reset();
          }
        };

        const onPointerCancel = () => {
          if (isDragging) reset();
        };

        thumb.addEventListener("pointerdown", onPointerDown);
        thumb.addEventListener("pointermove", onPointerMove);
        thumb.addEventListener("pointerup", finishDrag);
        thumb.addEventListener("pointercancel", onPointerCancel);

        container._dualSlideCleanup = () => {
          thumb.removeEventListener("pointerdown", onPointerDown);
          thumb.removeEventListener("pointermove", onPointerMove);
          thumb.removeEventListener("pointerup", finishDrag);
          thumb.removeEventListener("pointercancel", onPointerCancel);
        };
        container._dualSlideController = { reset };

        return container._dualSlideController;
      }
      window.attachDualSlideAction = attachDualSlideAction;

      function showConfirmDialog(title, message, onConfirm, options = {}) {
        const modal = document.getElementById("confirmDialogModal");
        if (!modal) return;

        const titleEl = document.getElementById("dialogTitle");
        const msgEl = document.getElementById("dialogMessage");
        if (titleEl) titleEl.textContent = title;
        if (msgEl) msgEl.textContent = message;

        modal.classList.add("active");

        const cleanup = () => {
          modal.classList.remove("active");
        };

        const swipeDual = document.getElementById("swipeDialogConfirmDual");
        if (swipeDual) {
          attachDualSlideAction(swipeDual, {
            leftLabel: options.cancelText || "Hủy",
            leftConfirmText: "Thả để hủy",
            rightLabel: options.confirmText || "Đồng ý",
            rightConfirmText: "Thả để thực hiện",
            leftTone: "neutral",
            rightTone: options.tone || "danger",
            onLeft: () => cleanup(),
            onRight: async () => {
              cleanup();
              if (onConfirm) await onConfirm();
            },
          });
        }
      }

      /* Kitbitz Vector Illustrations for Empty States */
      function getKitbitzEmptySvg(type = "tx") {
        if (type === "tx") {
          return `
          <div class="empty-state-box" style="text-align: center; padding: 38px 20px;">
            <svg class="empty-state-float" width="124" height="94" viewBox="0 0 124 94" fill="none" style="margin: 0 auto 12px; display: block;">
              <ellipse cx="62" cy="84" rx="34" ry="4" fill="var(--primary)" opacity="0.12"/>
              <rect x="25" y="20" width="70" height="50" rx="14" fill="var(--primary-light, #E8F7F0)" stroke="var(--primary, #2DA87B)" stroke-width="2"/>
              <rect x="35" y="30" width="50" height="30" rx="8" fill="var(--bg-card, #FFFFFF)" stroke="var(--primary, #2DA87B)" stroke-width="1.5" stroke-dasharray="3 3"/>
              <circle cx="60" cy="45" r="7" fill="var(--primary, #2DA87B)"/>
              <circle cx="88" cy="20" r="12" fill="var(--primary-solid, var(--primary, #2DA87B))" opacity="0.22"/>
              <path d="M88 14L88 26M82 20L94 20" stroke="var(--primary, #0E3834)" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <div style="font-size: 0.95rem; font-weight: 800; color: var(--text-primary); margin-bottom: 4px;">Chưa có giao dịch nào</div>
            <div style="font-size: 0.78rem; color: var(--text-secondary); max-width: 260px; margin: 0 auto;">Nhấn nút + bên dưới để tạo khoản thu/chi đầu tiên của bạn.</div>
          </div>
        `;
        }
        return "";
      }

      /* Dynamic Blob Image Compression (Thấp <50KB, TB <100KB, Cao <200KB) */
      async function compressImageFile(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = (e) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = async () => {
              const imgProf =
                window.FinMasterGfx && typeof window.FinMasterGfx.getImageCompressionProfile === "function"
                  ? window.FinMasterGfx.getImageCompressionProfile()
                  : null;
              const qualityMode =
                (State.settings && State.settings.image_quality) || "high";
              let maxDim = imgProf
                ? imgProf.maxDim
                : qualityMode === "low"
                  ? 700
                  : qualityMode === "medium"
                    ? 950
                    : qualityMode === "very_high"
                      ? 1920
                      : qualityMode === "ultra"
                        ? 2560
                        : 1200;
              let quality = imgProf
                ? imgProf.quality
                : qualityMode === "low"
                  ? 0.58
                  : qualityMode === "medium"
                    ? 0.68
                    : qualityMode === "very_high"
                      ? 0.86
                      : qualityMode === "ultra"
                        ? 0.94
                        : 0.75;
              let canvas = document.createElement("canvas");
              let ctx = canvas.getContext("2d");

              const scaleAndExportBlob = (targetDim, q) => {
                let w = img.width || 800;
                let h = img.height || 600;
                if (w > h) {
                  if (w > targetDim) {
                    h = Math.round((h * targetDim) / w);
                    w = targetDim;
                  }
                } else {
                  if (h > targetDim) {
                    w = Math.round((w * targetDim) / h);
                    h = targetDim;
                  }
                }
                canvas.width = Math.max(w, 1);
                canvas.height = Math.max(h, 1);
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                return new Promise((res) => {
                  if (canvas.toBlob) {
                    canvas.toBlob(
                      (b) => {
                        if (b) res(b);
                        else {
                          try {
                            const dataUrl = canvas.toDataURL("image/jpeg", q);
                            fetch(dataUrl)
                              .then((r) => r.blob())
                              .then(res)
                              .catch(() =>
                                res(new Blob([], { type: "image/jpeg" })),
                              );
                          } catch (e) {
                            res(new Blob([], { type: "image/jpeg" }));
                          }
                        }
                      },
                      "image/jpeg",
                      q,
                    );
                  } else {
                    try {
                      const dataUrl = canvas.toDataURL("image/jpeg", q);
                      fetch(dataUrl)
                        .then((r) => r.blob())
                        .then(res)
                        .catch(() => res(new Blob([], { type: "image/jpeg" })));
                    } catch (e) {
                      res(new Blob([], { type: "image/jpeg" }));
                    }
                  }
                });
              };

              let blob = await scaleAndExportBlob(maxDim, quality);

              // Set MAX_BYTES strictly:
              // low: 50KB (51,200 bytes)
              // medium: 100KB (102,400 bytes)
              // high: 200KB (204,800 bytes)
              const MAX_BYTES =
                qualityMode === "low"
                  ? 50 * 1024
                  : qualityMode === "medium"
                    ? 100 * 1024
                    : 200 * 1024;
              const steps =
                qualityMode === "low"
                  ? [
                      { dim: 600, q: 0.5 },
                      { dim: 500, q: 0.42 },
                      { dim: 420, q: 0.35 },
                      { dim: 360, q: 0.28 },
                    ]
                  : qualityMode === "medium"
                    ? [
                        { dim: 850, q: 0.6 },
                        { dim: 700, q: 0.5 },
                        { dim: 550, q: 0.42 },
                        { dim: 450, q: 0.35 },
                      ]
                    : [
                        { dim: 1000, q: 0.68 },
                        { dim: 800, q: 0.6 },
                        { dim: 640, q: 0.5 },
                        { dim: 500, q: 0.4 },
                      ];

              let stepIdx = 0;
              while (blob.size > MAX_BYTES && stepIdx < steps.length) {
                const cfg = steps[stepIdx];
                blob = await scaleAndExportBlob(cfg.dim, cfg.q);
                stepIdx++;
              }

              // Convert to DataURL for IndexedDB storage
              const blobReader = new FileReader();
              blobReader.readAsDataURL(blob);
              blobReader.onloadend = () => {
                resolve({
                  dataUrl: blobReader.result,
                  blob: blob,
                  sizeBytes: blob.size,
                });
              };
            };
            img.onerror = reject;
          };
          reader.onerror = reject;
        });
      }

      /* Confetti Burst */
      function launchConfetti() {
        const canvas = document.getElementById("confettiCanvas");
        if (!canvas || typeof canvas.getContext !== "function") return;
        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = [
          "#0E3834",
          "#2DA87B",
          "#7FE0B8",
          "#F16758",
          "#EBF3F1",
          "#FBBF24",
          "#60A5FA",
        ];

        for (let i = 0; i < 60; i++) {
          particles.push({
            x: canvas.width / 2,
            y: canvas.height * 0.7,
            vx: (Math.random() - 0.5) * 14,
            vy: (Math.random() - 0.85) * 16,
            size: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            opacity: 1,
          });
        }

        function animate() {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          let active = false;

          particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.38;
            p.rotation += p.rotationSpeed;
            p.opacity -= 0.015;

            if (p.opacity > 0) {
              active = true;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate((p.rotation * Math.PI) / 180);
              ctx.fillStyle = p.color;
              ctx.globalAlpha = p.opacity;
              ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
              ctx.restore();
            }
          });

          if (active) requestAnimationFrame(animate);
          else ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        requestAnimationFrame(animate);
      }

