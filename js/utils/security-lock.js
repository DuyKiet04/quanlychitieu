      let passcodeSetupStage = 1; // 1: Enter new PIN, 2: Confirm PIN
      let passcodeSetupFirstPin = "";
      let passcodeSetupConfirmPin = "";

      function openPasscodeSettingsModal() {
        const modal = document.getElementById("passcodeSettingsModal");
        if (!modal) return;
        passcodeSetupStage = 1;
        passcodeSetupFirstPin = "";
        passcodeSetupConfirmPin = "";
        updatePasscodeSetupUI();
        modal.classList.add("active");
        lucide.createIcons();
      }
      window.openPasscodeSettingsModal = openPasscodeSettingsModal;

      function closePasscodeSettingsModal() {
        const modal = document.getElementById("passcodeSettingsModal");
        if (modal) modal.classList.remove("active");
        passcodeSetupStage = 1;
        passcodeSetupFirstPin = "";
        passcodeSetupConfirmPin = "";
        updatePinLockUI();
      }
      window.closePasscodeSettingsModal = closePasscodeSettingsModal;

      function updatePasscodeSetupUI() {
        const titleEl = document.getElementById("passcodeSetupTitle");
        const descEl = document.getElementById("passcodeSetupDesc");
        const errorMsg = document.getElementById("passcodeSetupErrorMsg");
        const dots = document.querySelectorAll(
          "#passcodeSetupDots .passcode-dot",
        );

        if (passcodeSetupStage === 1) {
          if (titleEl) titleEl.textContent = "Thiết lập mã PIN";
          if (descEl) descEl.textContent = "Nhập 4 chữ số mã PIN mới";
          if (errorMsg) errorMsg.textContent = "";
          dots.forEach((dot, idx) => {
            dot.classList.toggle("filled", idx < passcodeSetupFirstPin.length);
          });
        } else {
          if (titleEl) titleEl.textContent = "Xác nhận mã PIN";
          if (descEl) descEl.textContent = "Nhập lại 4 chữ số để xác nhận";
          if (errorMsg) errorMsg.textContent = "";
          dots.forEach((dot, idx) => {
            dot.classList.toggle(
              "filled",
              idx < passcodeSetupConfirmPin.length,
            );
          });
        }
      }

      async function onPasscodeSetupKey(key) {
        if (typeof SoundEngine !== "undefined") SoundEngine.play("click");
        if (typeof triggerHaptic === "function") triggerHaptic("light");

        const errorMsg = document.getElementById("passcodeSetupErrorMsg");
        if (errorMsg) errorMsg.textContent = "";

        if (key === "back") {
          if (passcodeSetupStage === 1) {
            if (passcodeSetupFirstPin.length > 0) {
              passcodeSetupFirstPin = passcodeSetupFirstPin.slice(0, -1);
              updatePasscodeSetupUI();
            }
          } else {
            if (passcodeSetupConfirmPin.length > 0) {
              passcodeSetupConfirmPin = passcodeSetupConfirmPin.slice(0, -1);
              updatePasscodeSetupUI();
            }
          }
          return;
        }

        if (passcodeSetupStage === 1) {
          if (passcodeSetupFirstPin.length < 4) {
            passcodeSetupFirstPin += key;
            updatePasscodeSetupUI();

            if (passcodeSetupFirstPin.length === 4) {
              setTimeout(() => {
                passcodeSetupStage = 2;
                passcodeSetupConfirmPin = "";
                updatePasscodeSetupUI();
              }, 180);
            }
          }
        } else {
          if (passcodeSetupConfirmPin.length < 4) {
            passcodeSetupConfirmPin += key;
            updatePasscodeSetupUI();

            if (passcodeSetupConfirmPin.length === 4) {
              setTimeout(async () => {
                if (passcodeSetupConfirmPin === passcodeSetupFirstPin) {
                  // PIN matched!
                  State.settings.passcode_pin = passcodeSetupFirstPin;
                  State.settings.passcode_enabled = true;
                  await DB.put("settings", {
                    key: "passcode_pin",
                    value: passcodeSetupFirstPin,
                  });
                  await DB.put("settings", {
                    key: "passcode_enabled",
                    value: true,
                  });

                  if (typeof SoundEngine !== "undefined")
                    SoundEngine.play("success");
                  if (typeof triggerHaptic === "function")
                    triggerHaptic("success");
                  showToast("Đã thiết lập mã PIN bảo mật thành công!");
                  updatePinLockUI();
                  closePasscodeSettingsModal();
                } else {
                  // PIN mismatch!
                  if (typeof SoundEngine !== "undefined")
                    SoundEngine.play("delete");
                  if (typeof triggerHaptic === "function")
                    triggerHaptic("warning");
                  const dotsContainer =
                    document.getElementById("passcodeSetupDots");
                  if (dotsContainer) {
                    dotsContainer.classList.add("shake-error");
                    setTimeout(
                      () => dotsContainer.classList.remove("shake-error"),
                      450,
                    );
                  }
                  if (errorMsg)
                    errorMsg.textContent =
                      "Mã PIN không khớp, vui lòng thử lại!";
                  setTimeout(() => {
                    passcodeSetupStage = 1;
                    passcodeSetupFirstPin = "";
                    passcodeSetupConfirmPin = "";
                    updatePasscodeSetupUI();
                  }, 500);
                }
              }, 180);
            }
          }
        }
      }
      window.onPasscodeSetupKey = onPasscodeSetupKey;

      async function togglePinLockSetting(enabled) {
        if (enabled) {
          if (!State.settings.passcode_pin) {
            openPasscodeSettingsModal();
          } else {
            State.settings.passcode_enabled = true;
            await DB.put("settings", { key: "passcode_enabled", value: true });
            updatePinLockUI();
            showToast("Đã kích hoạt bảo vệ mã PIN!");
          }
        } else {
          State.settings.passcode_enabled = false;
          await DB.put("settings", { key: "passcode_enabled", value: false });
          updatePinLockUI();
          showToast("Đã tắt mã PIN bảo mật!");
        }
      }
      window.togglePinLockSetting = togglePinLockSetting;

      function updatePinLockUI() {
        const sw = document.getElementById("pinLockToggleSwitch");
        const changeBtn = document.getElementById("changePinBtn");
        const statusText = document.getElementById("pinLockStatusText");
        const activeActions = document.getElementById("pinLockActiveActions");

        const isEnabled = !!(
          State.settings &&
          State.settings.passcode_enabled &&
          State.settings.passcode_pin
        );
        if (sw) sw.checked = isEnabled;
        if (changeBtn)
          changeBtn.style.display = isEnabled ? "inline-block" : "none";
        if (activeActions)
          activeActions.style.display = isEnabled ? "block" : "none";
        if (statusText)
          statusText.textContent = isEnabled
            ? "Đã bật mã PIN bảo vệ"
            : "Chưa bật mã PIN bảo vệ";
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
      window.updatePinLockUI = updatePinLockUI;

      function lockAppNow() {
        if (typeof triggerHaptic === "function") triggerHaptic("medium");
        if (State.settings && State.settings.passcode_pin) {
          showPasscodeLockScreen();
        } else {
          openPasscodeSettingsModal();
        }
      }
      window.lockAppNow = lockAppNow;

      /* Flying Coins / Particles Animation for Transactions */

      /* iPhone-Style Numeric Passcode Lock Controller */
      let currentEnteredPin = "";

      function checkPasscodeOnLaunch() {
        if (
          State.settings &&
          State.settings.passcode_enabled &&
          State.settings.passcode_pin
        ) {
          showPasscodeLockScreen();
        }
      }

      document.addEventListener("visibilitychange", () => {
        if (
          !document.hidden &&
          State.settings &&
          State.settings.passcode_enabled &&
          State.settings.passcode_pin
        ) {
          showPasscodeLockScreen();
        }
      });

      function showPasscodeLockScreen() {
        const overlay = document.getElementById("passcodeLockOverlay");
        if (!overlay) return;
        currentEnteredPin = "";
        updatePasscodeDotsDisplay();
        const errorMsg = document.getElementById("passcodeErrorMessage");
        if (errorMsg) errorMsg.textContent = "";
        overlay.classList.add("active");
      }

      function updatePasscodeDotsDisplay() {
        const dots = document.querySelectorAll("#passcodeDots .passcode-dot");
        dots.forEach((dot, idx) => {
          dot.classList.toggle("filled", idx < currentEnteredPin.length);
        });
      }

      function onPasscodeKeypadPress(key) {
        if (typeof SoundEngine !== "undefined") SoundEngine.play("click");
        if (typeof triggerHaptic === "function") triggerHaptic("light");

        const errorMsg = document.getElementById("passcodeErrorMessage");
        if (errorMsg) errorMsg.textContent = "";

        if (key === "back") {
          if (currentEnteredPin.length > 0) {
            currentEnteredPin = currentEnteredPin.slice(0, -1);
            updatePasscodeDotsDisplay();
          }
          return;
        }

        if (key === "cancel") {
          currentEnteredPin = "";
          updatePasscodeDotsDisplay();
          return;
        }

        if (currentEnteredPin.length < 4) {
          currentEnteredPin += key;
          updatePasscodeDotsDisplay();

          if (currentEnteredPin.length === 4) {
            setTimeout(verifyPasscodeAttempt, 120);
          }
        }
      }
      window.onPasscodeKeypadPress = onPasscodeKeypadPress;

      function verifyPasscodeAttempt() {
        const expectedPin = State.settings?.passcode_pin || "1234";
        const overlay = document.getElementById("passcodeLockOverlay");
        const dotsContainer = document.getElementById("passcodeDots");
        const errorMsg = document.getElementById("passcodeErrorMessage");

        if (currentEnteredPin === expectedPin) {
          if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
          if (typeof triggerHaptic === "function") triggerHaptic("success");
          if (overlay) {
            overlay.style.transition = "opacity 0.3s ease, transform 0.3s ease";
            overlay.style.opacity = "0";
            overlay.style.transform = "scale(0.96)";
            setTimeout(() => {
              overlay.classList.remove("active");
              overlay.style.opacity = "";
              overlay.style.transform = "";
            }, 320);
          }
          currentEnteredPin = "";
        } else {
          if (typeof SoundEngine !== "undefined") SoundEngine.play("delete");
          if (typeof triggerHaptic === "function") triggerHaptic("warning");
          if (dotsContainer) {
            dotsContainer.classList.add("shake-error");
            setTimeout(
              () => dotsContainer.classList.remove("shake-error"),
              450,
            );
          }
          if (errorMsg)
            errorMsg.textContent = "Mật khẩu không đúng, vui lòng thử lại";
          currentEnteredPin = "";
          setTimeout(updatePasscodeDotsDisplay, 300);
        }
      }

