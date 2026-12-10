      /* Wallet Management & Form Handlers */
      let selectedWalletColor = "#34D399";
      let selectedWalletIcon = "landmark";

      function initWalletModalControls(chosenColor, chosenIcon) {
        selectedWalletColor = chosenColor || "#34D399";
        selectedWalletIcon = chosenIcon || "landmark";

        // 1. Color Palette
        const palette = document.getElementById("walletColorPalette");
        if (palette) {
          palette.innerHTML = "";
          COLOR_PALETTE.forEach((c) => {
            const dot = document.createElement("div");
            dot.style.cssText = `width: 32px; height: 32px; border-radius: 50%; background-color: ${c}; cursor: pointer; transition: transform 0.15s ease;`;
            dot.style.border =
              c.toLowerCase() === selectedWalletColor.toLowerCase()
                ? "3px solid var(--text-primary)"
                : "2px solid transparent";
            if (c.toLowerCase() === selectedWalletColor.toLowerCase())
              dot.style.transform = "scale(1.15)";

            dot.onclick = () => {
              selectedWalletColor = c;
              palette.querySelectorAll("div").forEach((d) => {
                d.style.border = "2px solid transparent";
                d.style.transform = "scale(1)";
              });
              dot.style.border = "3px solid var(--text-primary)";
              dot.style.transform = "scale(1.15)";
            };
            palette.appendChild(dot);
          });
        }

        // 2. Icon Picker
        const iconPicker = document.getElementById("walletIconPicker");
        if (iconPicker) {
          iconPicker.innerHTML = "";
          const WALLET_ICONS = [
            "landmark",
            "wallet",
            "banknote",
            "credit-card",
            "smartphone",
            "piggy-bank",
            "coins",
            "dollar-sign",
            "shield-check",
            "briefcase",
            "receipt",
            "shopping-bag",
          ];
          WALLET_ICONS.forEach((ic) => {
            const item = document.createElement("div");
            item.style.cssText =
              "padding: 10px; border-radius: 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s ease;";
            const isSelected = ic === selectedWalletIcon;
            item.style.background = isSelected
              ? "var(--primary-solid, var(--primary))"
              : "var(--bg-card-subtle)";
            item.style.color = isSelected ? "var(--primary-ink, #FFFFFF)" : "var(--text-secondary)";
            item.style.border = isSelected
              ? "1px solid var(--primary-solid, var(--primary))"
              : "1px solid var(--border-card)";

            item.innerHTML = `<i data-lucide="${ic}" style="width: 20px; height: 20px;"></i>`;

            item.onclick = () => {
              selectedWalletIcon = ic;
              iconPicker.querySelectorAll("div").forEach((d) => {
                d.style.background = "var(--bg-card-subtle)";
                d.style.color = "var(--text-secondary)";
                d.style.border = "1px solid var(--border-card)";
              });
              item.style.background = "var(--primary-solid, var(--primary))";
              item.style.color = "var(--primary-ink, #FFFFFF)";
              item.style.border = "1px solid var(--primary-solid, var(--primary))";
            };
            iconPicker.appendChild(item);
          });
        }
        lucide.createIcons();
      }

      function syncWalletTypeExtraFields() {
        const type = document.getElementById("walletFormType")?.value;
        const creditGrp = document.getElementById("walletCreditGroup");
        const assetGrp = document.getElementById("walletAssetGroup");
        if (creditGrp) creditGrp.style.display = type === "credit" ? "block" : "none";
        if (assetGrp) assetGrp.style.display = type === "asset" ? "block" : "none";
      }
      window.syncWalletTypeExtraFields = syncWalletTypeExtraFields;

      function recalcWalletAssetValue() {
        const qty = parseFloat(document.getElementById("walletAssetQtyInput")?.value) || 0;
        const rate = parseVNDInput(document.getElementById("walletAssetRateInput")?.value || "0") || 0;
        if (qty > 0 && rate > 0) {
          const initEl = document.getElementById("walletFormInitialBalance");
          if (initEl) initEl.value = formatNumberOnly(Math.round(qty * rate));
        }
      }
      window.recalcWalletAssetValue = recalcWalletAssetValue;

      function openAddWalletModal() {
        const modal = document.getElementById("walletFormModal");
        if (!modal) return;

        document.getElementById("walletFormTitle").textContent =
          "Thêm ví tài khoản mới";
        document.getElementById("walletFormEditId").value = "";
        document.getElementById("walletFormName").value = "";
        document.getElementById("walletFormType").value = "bank";
        document.getElementById("walletFormInitialBalance").value = "0";
        document.getElementById("walletFormIsDefault").checked =
          State.wallets.length === 0;
        if (document.getElementById("walletCreditLimitInput")) document.getElementById("walletCreditLimitInput").value = "";
        if (document.getElementById("walletStatementDayInput")) document.getElementById("walletStatementDayInput").value = "20";
        if (document.getElementById("walletAssetUnitInput")) document.getElementById("walletAssetUnitInput").value = "chỉ";
        if (document.getElementById("walletAssetQtyInput")) document.getElementById("walletAssetQtyInput").value = "";
        if (document.getElementById("walletAssetRateInput")) document.getElementById("walletAssetRateInput").value = "";
        syncWalletTypeExtraFields();

        initWalletModalControls("#34D399", "landmark");
        modal.classList.add("active");
        lucide.createIcons();
      }

      function openEditWalletModal(walletId) {
        const w = State.wallets.find((x) => x.id === walletId);
        if (!w) return;

        const modal = document.getElementById("walletFormModal");
        if (!modal) return;

        document.getElementById("walletFormTitle").textContent =
          `Chỉnh sửa ví: ${w.name}`;
        document.getElementById("walletFormEditId").value = w.id;
        document.getElementById("walletFormName").value = w.name;
        document.getElementById("walletFormType").value = w.type || "bank";
        document.getElementById("walletFormInitialBalance").value =
          formatNumberOnly(w.initialBalance || 0);
        document.getElementById("walletFormIsDefault").checked = !!w.isDefault;
        if (document.getElementById("walletCreditLimitInput")) {
          document.getElementById("walletCreditLimitInput").value = w.creditLimit ? formatNumberOnly(w.creditLimit) : "";
        }
        if (document.getElementById("walletStatementDayInput")) {
          document.getElementById("walletStatementDayInput").value = w.statementDay || "20";
        }
        if (document.getElementById("walletAssetUnitInput")) {
          document.getElementById("walletAssetUnitInput").value = w.assetUnitName || "chỉ";
        }
        if (document.getElementById("walletAssetQtyInput")) {
          document.getElementById("walletAssetQtyInput").value = w.assetQty || "";
        }
        if (document.getElementById("walletAssetRateInput")) {
          document.getElementById("walletAssetRateInput").value = w.assetUnitRate ? formatNumberOnly(w.assetUnitRate) : "";
        }
        syncWalletTypeExtraFields();

        initWalletModalControls(w.color || "#34D399", w.icon || "landmark");
        modal.classList.add("active");
        lucide.createIcons();
      }

      async function saveWalletFromForm() {
        const name = document.getElementById("walletFormName").value.trim();
        if (!name) {
          showToast("Vui lòng nhập tên ví!", true);
          return;
        }

        const editId = document.getElementById("walletFormEditId").value;
        const type = document.getElementById("walletFormType").value;
        let initBal =
          parseVNDInput(
            document.getElementById("walletFormInitialBalance").value,
          ) || 0;
        const isDefault = document.getElementById(
          "walletFormIsDefault",
        ).checked;

        const creditLimit = type === "credit" ? parseVNDInput(document.getElementById("walletCreditLimitInput")?.value || "0") || 0 : 0;
        const statementDay = type === "credit" ? Math.min(31, Math.max(1, parseInt(document.getElementById("walletStatementDayInput")?.value, 10) || 20)) : null;
        const assetUnitName = type === "asset" ? (document.getElementById("walletAssetUnitInput")?.value.trim() || "chỉ") : "";
        const assetQty = type === "asset" ? parseFloat(document.getElementById("walletAssetQtyInput")?.value) || 0 : 0;
        const assetUnitRate = type === "asset" ? parseVNDInput(document.getElementById("walletAssetRateInput")?.value || "0") || 0 : 0;
        if (type === "asset" && assetQty > 0 && assetUnitRate > 0 && initBal === 0) {
          initBal = Math.round(assetQty * assetUnitRate);
        }

        // Nếu ví này được đặt làm mặc định -> Bỏ mặc định các ví khác
        if (isDefault) {
          for (const w of State.wallets) {
            if (w.id !== editId && w.isDefault) {
              w.isDefault = false;
              await DB.put("wallets", w);
            }
          }
        }

        if (editId) {
          // Cập nhật ví hiện có
          const idx = State.wallets.findIndex((x) => x.id === editId);
          if (idx !== -1) {
            State.wallets[idx].name = name;
            State.wallets[idx].type = type;
            State.wallets[idx].initialBalance = initBal;
            State.wallets[idx].color = selectedWalletColor;
            State.wallets[idx].icon = selectedWalletIcon;
            State.wallets[idx].isDefault = isDefault;
            State.wallets[idx].creditLimit = creditLimit;
            State.wallets[idx].statementDay = statementDay;
            State.wallets[idx].assetUnitName = assetUnitName;
            State.wallets[idx].assetQty = assetQty;
            State.wallets[idx].assetUnitRate = assetUnitRate;

            await DB.put("wallets", State.wallets[idx]);
            showToast("Đã cập nhật thông tin ví!");
          }
        } else {
          // Tạo ví mới
          const newWallet = {
            id: "w_" + Date.now(),
            name: name,
            type: type,
            initialBalance: initBal,
            icon: selectedWalletIcon,
            color: selectedWalletColor,
            isDefault: isDefault || State.wallets.length === 0,
            creditLimit,
            statementDay,
            assetUnitName,
            assetQty,
            assetUnitRate,
          };
          await DB.put("wallets", newWallet);
          State.wallets.push(newWallet);
          showToast("Đã tạo ví mới thành công!");
        }

        document.getElementById("walletFormModal").classList.remove("active");
        populateWalletOptions();
        renderAllScreens();
      }

      async function deleteWalletPrompt(walletId) {
        const w = State.wallets.find((x) => x.id === walletId);
        if (!w) return;

        if (State.wallets.length <= 1) {
          showToast("Bạn phải giữ lại ít nhất 1 ví tài khoản!", true);
          return;
        }

        if (w.isDefault) {
          showToast(
            "Không thể xóa ví mặc định! Hãy đặt ví khác làm mặc định trước.",
            true,
          );
          return;
        }

        const usedTxs = State.transactions.filter(
          (t) =>
            t.walletId === walletId ||
            t.fromWalletId === walletId ||
            t.toWalletId === walletId,
        );
        const defaultWallet =
          State.wallets.find((x) => x.isDefault && x.id !== walletId) ||
          State.wallets.find((x) => x.id !== walletId);

        const walletBackup = { ...w };
        const restoreWallet = async (txSnapshots = []) => {
          await DB.put("wallets", walletBackup);
          State.wallets.push(walletBackup);
          for (const snap of txSnapshots) {
            const idx = State.transactions.findIndex((t) => t.id === snap.id);
            if (idx !== -1) State.transactions[idx] = snap;
            await DB.put("transactions", snap);
          }
          populateWalletOptions();
          renderAllScreens();
          renderWalletList();
          showToast(`Đã khôi phục ví "${walletBackup.name}"!`);
        };

        if (usedTxs.length > 0) {
          showConfirmDialog(
            "Xóa ví: " + w.name,
            `Ví này đang liên kết với ${usedTxs.length} giao dịch. Nếu xóa, các giao dịch này sẽ tự động chuyển sang ví "${defaultWallet.name}". Bạn có chắc chắn muốn xóa không?`,
            async () => {
              const txSnapshots = usedTxs.map((t) => ({ ...t }));
              // Chuyển giao dịch sang ví mặc định
              for (const tx of usedTxs) {
                let changed = false;
                if (tx.walletId === walletId) {
                  tx.walletId = defaultWallet.id;
                  changed = true;
                }
                if (tx.fromWalletId === walletId) {
                  tx.fromWalletId = defaultWallet.id;
                  changed = true;
                }
                if (tx.toWalletId === walletId) {
                  tx.toWalletId = defaultWallet.id;
                  changed = true;
                }
                if (changed) await DB.put("transactions", tx);
              }

              await DB.delete("wallets", walletId);
              State.wallets = State.wallets.filter((x) => x.id !== walletId);

              populateWalletOptions();
              renderAllScreens();
              renderWalletList();
              showToast(
                `Đã xóa ví "${w.name}" và chuyển giao dịch an toàn!`,
                false,
                () => restoreWallet(txSnapshots),
              );
            },
          );
        } else {
          showConfirmDialog(
            "Xóa ví tài khoản",
            `Bạn có chắc chắn muốn xóa ví "${w.name}" không?`,
            async () => {
              await DB.delete("wallets", walletId);
              State.wallets = State.wallets.filter((x) => x.id !== walletId);

              populateWalletOptions();
              renderAllScreens();
              renderWalletList();
              showToast(`Đã xóa ví "${w.name}" thành công!`, false, () => restoreWallet([]));
            },
          );
        }
      }

      window.deleteWalletItem = deleteWalletPrompt;

      function openWalletManagerModal() {
        renderWalletList();
        document.getElementById("walletManageModal").classList.add("active");
        lucide.createIcons();
      }

      function renderWalletList() {
        const container = document.getElementById("walletListContainer");
        if (!container) return;
        container.innerHTML = "";
        const { walletBalances } = calculateFinancialBalances();

        State.wallets.forEach((w) => {
          const bal = walletBalances[w.id] || 0;
          const row = document.createElement("div");
          row.style.display = "flex";
          row.style.alignItems = "center";
          row.style.justifyContent = "space-between";
          row.style.padding = "12px 14px";
          row.style.background = "var(--bg-card-subtle)";
          row.style.borderRadius = "var(--radius-md)";
          row.style.border = "1px solid var(--border-card)";

          row.innerHTML = `
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 10px; background: ${w.color || "#60A5FA"}20; color: ${w.color || "#60A5FA"}; display: flex; align-items: center; justify-content: center;">
              <i data-lucide="${w.icon || "wallet"}" style="width: 18px; height: 18px;"></i>
            </div>
            <div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 0.9rem; font-weight: 700;">${w.name}</span>
                ${w.isDefault ? '<span class="tx-badge" style="background: rgba(45,212,191,0.14); color: var(--mint); font-size: 0.65rem;">Mặc định</span>' : ""}
              </div>
              <div style="font-size: 0.76rem; color: var(--text-secondary);">${formatVND(bal)}</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button class="btn-icon-subtle" onclick="document.getElementById('walletManageModal').classList.remove('active'); openEditWalletModal('${w.id}');" title="Chỉnh sửa" style="color: #2563EB; width: 34px; height: 34px;">
              <i data-lucide="pencil" style="width: 15px; height: 15px;"></i>
            </button>
            ${
              !w.isDefault
                ? `
              <button class="btn-icon-subtle" onclick="deleteWalletPrompt('${w.id}')" title="Xóa" style="color: var(--expense); width: 34px; height: 34px;">
                <i data-lucide="trash-2" style="width: 15px; height: 15px;"></i>
              </button>
            `
                : ""
            }
          </div>
        `;
          container.appendChild(row);
        });
        lucide.createIcons();
      }

      function populateWalletOptions() {
        const select = document.getElementById("wizardWalletSelect");
        const fromSel = document.getElementById("transferFromWalletSelect");
        const toSel = document.getElementById("transferToWalletSelect");

        if (!select) return;
        select.innerHTML = "";
        if (fromSel) fromSel.innerHTML = "";
        if (toSel) toSel.innerHTML = "";

        const { walletBalances } = calculateFinancialBalances();

        State.wallets.forEach((w) => {
          const bal = walletBalances[w.id] || 0;
          const opt = document.createElement("option");
          opt.value = w.id;
          opt.textContent = `${w.name} (${formatVND(bal)})`;
          select.appendChild(opt);

          if (fromSel) {
            const optF = document.createElement("option");
            optF.value = w.id;
            optF.textContent = `${w.name} (${formatVND(bal)})`;
            fromSel.appendChild(optF);
          }

          if (toSel) {
            const optT = document.createElement("option");
            optT.value = w.id;
            optT.textContent = `${w.name} (${formatVND(bal)})`;
            toSel.appendChild(optT);
          }
        });
      }

      /* Wallet Transfer Modal Handler */
      function openTransferModal(defaultFromWalletId = null) {
        populateWalletOptions();
        const fromSel = document.getElementById("transferFromWalletSelect");
        const toSel = document.getElementById("transferToWalletSelect");
        if (fromSel && defaultFromWalletId && typeof defaultFromWalletId === "string") {
          fromSel.value = defaultFromWalletId;
        }
        if (fromSel && toSel && toSel.options.length > 1 && fromSel.value === toSel.value) {
          toSel.selectedIndex = (fromSel.selectedIndex + 1) % toSel.options.length;
        }
        document.getElementById("transferAmountInput").value = "";
        document.getElementById("transferDateInput").value = getTodayString();
        document.getElementById("transferNoteInput").value = "";
        if (typeof openModalSmooth === "function") openModalSmooth("transferModal");
        else document.getElementById("transferModal").classList.add("active");
      }

      async function executeWalletTransfer() {
        const fromId = document.getElementById(
          "transferFromWalletSelect",
        ).value;
        const toId = document.getElementById("transferToWalletSelect").value;
        const amt = parseVNDInput(
          document.getElementById("transferAmountInput").value,
        );
        const dateVal =
          document.getElementById("transferDateInput").value ||
          getTodayString();
        const noteVal = document
          .getElementById("transferNoteInput")
          .value.trim();

        if (fromId === toId) {
          showToast("Ví nguồn và ví đích không được trùng nhau!", true);
          return;
        }
        if (amt <= 0) {
          showToast("Số tiền chuyển phải lớn hơn 0!", true);
          return;
        }

        const txRecord = {
          id: "tx_tf_" + Date.now(),
          type: "transfer",
          amount: amt,
          fromWalletId: fromId,
          toWalletId: toId,
          date: dateVal,
          note: noteVal || "Chuyển tiền nội bộ",
          createdAt: Date.now(),
        };

        await DB.put("transactions", txRecord);
        State.transactions.unshift(txRecord);

        if (typeof closeModalSmooth === "function") closeModalSmooth("transferModal");
        else document.getElementById("transferModal").classList.remove("active");
        showToast("Chuyển tiền giữa các ví thành công!");
        populateWalletOptions();
        renderAllScreens();
      }


