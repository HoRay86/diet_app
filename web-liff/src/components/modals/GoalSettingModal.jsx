import React, { useEffect, useState, useMemo } from "react";
import {
  GOAL_TYPES,
  GOAL_TYPE_DISPLAY_NAMES,
  ACTIVITY_LEVEL_OPTIONS,
  ACTIVITY_LEVELS,
  inferGoalType,
  validateGoalType,
} from "@/utils/constants";
import ConfirmModal from "./ConfirmModal";

function GoalSettingModal({
  isOpen,
  mode,          // "init" | "edit" | "missingBaseline"
  meData = {},
  onClose,
  onSave,
}) {
  // 將 meData 中的中文 goalType 轉換為英文（如果有的話）
  const initialGoalType = useMemo(() => {
    if (meData.goalType === '減重派' || meData.goalType === GOAL_TYPES.LOSS) return GOAL_TYPES.LOSS;
    if (meData.goalType === '增重派' || meData.goalType === GOAL_TYPES.GAIN) return GOAL_TYPES.GAIN;
    return GOAL_TYPES.LOSS; // 預設
  }, [meData.goalType]);

  // 活動等級：使用資料庫中的值或預設值
  const initialActivityLevel = useMemo(() => {
    const current = meData.profile?.activityLevel;
    // 如果已經是有效的英文值，直接使用
    if (current && Object.values(ACTIVITY_LEVELS).includes(current)) return current;
    return ACTIVITY_LEVELS.MODERATE; // 預設
  }, [meData.profile?.activityLevel]);

  const [goalType, setGoalType] = useState(initialGoalType);
  const [goalWeight, setGoalWeight] = useState(
    meData.goalWeight != null ? String(meData.goalWeight) : ""
  );
  const [baselineWeight, setBaselineWeight] = useState(
    meData.currentWeight != null ? String(meData.currentWeight) : ""
  );

  // BMR/TDEE 相關
  const [height, setHeight] = useState(meData.profile?.heightCm || "");
  const [birthDate, setBirthDate] = useState(
    meData.profile?.birthDate 
      ? new Date(meData.profile.birthDate).toISOString().split('T')[0] 
      : ""
  );
  const [gender, setGender] = useState(meData.profile?.gender || "");
  const [activityLevel, setActivityLevel] = useState(initialActivityLevel);
  
  // 驗證狀態
  const [validationError, setValidationError] = useState("");
  const [delayedValidationError, setDelayedValidationError] = useState(""); // 延遲顯示的驗證錯誤
  const [goalWeightError, setGoalWeightError] = useState(""); // 目標體重格式錯誤
  const [baselineWeightError, setBaselineWeightError] = useState(""); // 初始體重格式錯誤
  const [heightError, setHeightError] = useState(""); // 身高格式錯誤
  
  // ConfirmModal 狀態
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmModalConfig, setConfirmModalConfig] = useState(null);

  // 驗證數字格式：必須是數字，最多小數點後兩位
  const validateNumberFormat = (value, fieldName) => {
    if (!value || String(value).trim() === "") return ""; // 空值不驗證
    
    const valueStr = String(value);
    
    // 正則表達式：允許整數或最多兩位小數的數字
    const numberRegex = /^\d+(\.\d{1,2})?$/;
    
    if (!numberRegex.test(valueStr)) {
      return `${fieldName}格式錯誤，請輸入數字（最多小數點後兩位）`;
    }
    
    const num = parseFloat(valueStr);
    if (isNaN(num) || num <= 0) {
      return `${fieldName}必須大於 0`;
    }
    
    return "";
  };

  // 是否要強制填 baseline 體重
  // 只有在「新會員」或「缺少基準值」模式下才需要強制填寫
  // 編輯模式下，資料庫應該已經有初始體重值，所以不需要強制檢查
  const mustFillBaseline = mode === "init" || mode === "missingBaseline";

  // 檢查六個月內是否不能改動（使用 created_at）
  const checkSixMonthRestriction = (setAt) => {
    if (!setAt) return false;
    
    const setDate = new Date(setAt);
    const now = new Date();
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    return setDate > sixMonthsAgo;
  };

  // 檢查目標體重是否在六個月內設置
  const isGoalWeightRestricted = useMemo(() => {
    if (!meData.goalWeightKg || mode === "init") return false;
    const setAt = meData.goalWeightSetAt || meData.createdAt;
    return checkSixMonthRestriction(setAt);
  }, [meData.goalWeightKg, meData.goalWeightSetAt, meData.createdAt, mode]);

  // 檢查初始體重是否在六個月內設置
  const isBaselineWeightRestricted = useMemo(() => {
    if (!meData.initialWeightKg || mode === "init" || mode === "missingBaseline") return false;
    const setAt = meData.initialWeightSetAt || meData.createdAt;
    return checkSixMonthRestriction(setAt);
  }, [meData.initialWeightKg, meData.initialWeightSetAt, meData.createdAt, mode]);

  // 檢查是否有任何體重限制
  const hasWeightRestriction = isGoalWeightRestricted || isBaselineWeightRestricted;

  // 打開時同步 meData
  useEffect(() => {
    if (isOpen) {
      setGoalType(initialGoalType);
      setGoalWeight(
        meData.goalWeight != null ? String(meData.goalWeight) : ""
      );
      setBaselineWeight(
        meData.currentWeight != null ? String(meData.currentWeight) : ""
      );
      setHeight(meData.profile?.heightCm || "");
      setBirthDate(
        meData.profile?.birthDate 
          ? new Date(meData.profile.birthDate).toISOString().split('T')[0] 
          : ""
      );
      setActivityLevel(initialActivityLevel);
      setValidationError("");
      setShowConfirmModal(false);
    }
  }, [isOpen, meData, initialGoalType, initialActivityLevel]);

  // 智能判斷目標類型：當輸入體重時，自動判斷應該是減重還是增重
  // 使用 debounce 延遲判斷，等用戶輸入完成後再判斷
  useEffect(() => {
    const goal = parseFloat(goalWeight);
    const baseline = parseFloat(baselineWeight);
    
    // 如果兩個體重都有值，延遲 1.5 秒後再判斷（給用戶時間完成輸入）
    if (goal && baseline && !isNaN(goal) && !isNaN(baseline)) {
      const timer = setTimeout(() => {
        const inferredType = inferGoalType(goal, baseline);
        if (inferredType) {
          const currentIsValid = validateGoalType(goalType, goal, baseline).isValid;
          if (!currentIsValid && inferredType !== goalType) {
            setGoalType(inferredType);
            setValidationError("");
          }
        }
      }, 1200); // 延遲 1.2 秒
      
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goalWeight, baselineWeight]);

  // 驗證數字格式（體重/身高）- 延遲驗證（避免輸入第一個字符就跳提示）
  useEffect(() => {
    if (!goalWeight || String(goalWeight).trim() === "") {
      setGoalWeightError("");
      return;
    }
    const timer = setTimeout(() => {
      setGoalWeightError(validateNumberFormat(goalWeight, "目標體重"));
    }, 500); // 延遲 500ms
    return () => clearTimeout(timer);
  }, [goalWeight]);

  useEffect(() => {
    if (!baselineWeight || String(baselineWeight).trim() === "") {
      setBaselineWeightError("");
      return;
    }
    const timer = setTimeout(() => {
      setBaselineWeightError(validateNumberFormat(baselineWeight, "初始體重"));
    }, 500); // 延遲 500ms
    return () => clearTimeout(timer);
  }, [baselineWeight]);

  useEffect(() => {
    if (!height || String(height).trim() === "") {
      setHeightError("");
      return;
    }
    const timer = setTimeout(() => {
      setHeightError(validateNumberFormat(height, "身高"));
    }, 500); // 延遲 500ms
    return () => clearTimeout(timer);
  }, [height]);

  // 驗證目標類型與體重的一致性 - 延遲顯示（避免輸入第一個數字就跳提示）
  useEffect(() => {
    const timer = setTimeout(() => {
      const goal = parseFloat(goalWeight);
      const baseline = parseFloat(baselineWeight);
      
      if (goal && baseline && goalType) {
        const validation = validateGoalType(goalType, goal, baseline);
        if (!validation.isValid) {
          setDelayedValidationError(validation.message);
        } else {
          setDelayedValidationError("");
        }
      } else {
        setDelayedValidationError("");
      }
    }, 800); // 延遲 800ms 顯示

    return () => clearTimeout(timer);
  }, [goalType, goalWeight, baselineWeight]);

  // 同步延遲的驗證錯誤到顯示的驗證錯誤
  useEffect(() => {
    setValidationError(delayedValidationError);
  }, [delayedValidationError]);

  // 計算是否可以提交
  // 必須三個選項都完成：目標類型、目標體重、初始體重
  // 並且沒有格式錯誤
  const canSubmit = useMemo(() => {
    const goal = parseFloat(goalWeight);
    const baseline = parseFloat(baselineWeight);
    
    // 必填驗證：三個選項都必須填寫
    if (!goalType) return false; // 目標類型必須選擇
    if (!goal || isNaN(goal) || goal <= 0) return false; // 目標體重必須是有效數字
    if (!baseline || isNaN(baseline) || baseline <= 0) return false; // 初始體重必須是有效數字
    
    // 檢查格式錯誤
    if (goalWeightError || baselineWeightError) return false;
    
    // 驗證目標類型與體重的一致性
    const validation = validateGoalType(goalType, goal, baseline);
    if (!validation.isValid) return false;
    
    return true;
  }, [goalWeight, baselineWeight, goalType, goalWeightError, baselineWeightError]);

  // 檢查基本資料是否完整（用於計算 BMR/TDEE）
  const hasCompleteBMRData = useMemo(() => {
    return !!(height && birthDate && gender && activityLevel);
  }, [height, birthDate, gender, activityLevel]);

  // 檢查基本資料是否部分填寫（至少填了一個，但不是全部）
  const hasPartialBMRData = useMemo(() => {
    const fields = [height, birthDate, gender, activityLevel];
    const filledCount = fields.filter(Boolean).length;
    // 如果填了 1-3 個，就是部分填寫
    return filledCount > 0 && filledCount < 4;
  }, [height, birthDate, gender, activityLevel]);

  if (!isOpen) return null;

  const handleSave = () => {
    console.log('canSubmit', canSubmit);
    if (!canSubmit) return;

    // 第一次打開（init 模式）：只檢查基本資料是否完整，不顯示六個月提示
    if (mode === "init") {
      // 檢查基本資料部分填寫的情況
      if (hasPartialBMRData && !hasCompleteBMRData) {
        setConfirmModalConfig({
          icon: "💡",
          title: "提示",
          message: "您的基本資料尚未填寫完整，將無法計算 BMR/TDEE。\n\n是否仍要儲存？",
          btnTop: {
            text: "繼續儲存",
            onClick: () => {
              setShowConfirmModal(false);
              proceedWithSave();
            },
            variant: "primary"
          },
          btnBottom: {
            text: "取消",
            onClick: () => setShowConfirmModal(false),
            variant: "secondary"
          }
        });
        setShowConfirmModal(true);
        return;
      }
      // 如果基本資料完整或完全沒填，直接儲存（不顯示確認 modal）
      proceedWithSave();
      return;
    }

    // 編輯模式：先檢查基本資料，再顯示確認送出 modal
    // 如果基本資料部分填寫，先顯示提示
    if (hasPartialBMRData && !hasCompleteBMRData) {
      setConfirmModalConfig({
        icon: "💡",
        title: "提示",
        message: "您的基本資料尚未填寫完整，將無法計算 BMR/TDEE。\n\n是否仍要儲存？",
        btnTop: {
          text: "繼續儲存",
          onClick: () => {
            setShowConfirmModal(false);
            // 關閉提示 modal 後，顯示確認送出 modal
            setTimeout(() => {
              setConfirmModalConfig({
                icon: "💾",
                title: "確認送出",
                message: "確定要儲存這些設定嗎？",
                btnTop: {
                  text: "確定送出",
                  onClick: () => {
                    setShowConfirmModal(false);
                    proceedWithSave();
                  },
                  variant: "primary"
                },
                btnBottom: {
                  text: "修改數據",
                  onClick: () => setShowConfirmModal(false),
                  variant: "secondary"
                }
              });
              setShowConfirmModal(true);
            }, 100);
          },
          variant: "primary"
        },
        btnBottom: {
          text: "取消",
          onClick: () => setShowConfirmModal(false),
          variant: "secondary"
        }
      });
      setShowConfirmModal(true);
      return;
    }

    // 如果基本資料完整或完全沒填，直接顯示確認送出 modal
    setConfirmModalConfig({
      icon: "💾",
      title: "確認送出",
      message: "確定要儲存這些設定嗎？",
      btnTop: {
        text: "確定送出",
        onClick: () => {
          setShowConfirmModal(false);
          proceedWithSave();
        },
        variant: "primary"
      },
      btnBottom: {
        text: "修改數據",
        onClick: () => setShowConfirmModal(false),
        variant: "secondary"
      }
    });
    setShowConfirmModal(true);
  };

  const proceedWithSave = () => {
    const goal = parseFloat(goalWeight);
    const baseline = parseFloat(baselineWeight);

    // 傳送英文值給 API
    const payload = {
      goalType, // 已經是英文 ('loss' 或 'gain')
      goalWeight: goal,
      baselineWeight: baseline || null,
      height: height ? parseFloat(height) : null,
      birthDate: birthDate || null,
      gender: gender || null,
      activityLevel, // 已經是英文 ('sedentary', 'light', 等)
    };

    onSave(payload);
  };

  return (
    <>
      <div className="settings-overlay">
        <div className="settings-panel">
          {/* header */}
          <div className="settings-header-row">
            <div className="settings-header-left">
              <div className="settings-title">
                  目標 / 基本狀態
              </div>

              <div className="settings-desc">
                {mode === "init"
                  ? "做不做得到再說，總之先訂個目標吧"
                  : mode === "missingBaseline"
                  ? "好久沒看到你了～ 更新目前體重和目標吧"
                  : "有本事把自己吃胖，就該有本事瘦下來！"}
              </div>
            </div>

            <button
              className="settings-close-btn"
              onClick={() => {
                // 只有在「新會員」或「缺少基準值」模式下，且尚未填寫初始體重時，才顯示提示
                if (mustFillBaseline && !baselineWeight) {
                  setConfirmModalConfig({
                    icon: "⚠️",
                    title: "温馨提醒",
                    message: "您的資料尚未填寫完成，離開後將需要重新開始。",
                    btnTop: {
                      text: "留在此頁面",
                      onClick: () => setShowConfirmModal(false),
                      variant: "primary"
                    },
                    btnBottom: {
                      text: "離開",
                      onClick: () => {
                        setShowConfirmModal(false);
                        onClose();
                      },
                      variant: "secondary"
                    }
                  });
                  setShowConfirmModal(true);
                  return;
                }
                onClose();
              }}
            >
              {mode === "init" ? "回 LINE" : "關閉"}
            </button>
          </div>

          {/* 目標區塊 */}
          <section className="settings-section" style={{ gap: "var(--space-md)", borderColor: "var(--accent-200)" }}>
            {/* 目標派別 */}
            <div className="settings-row-goal">
              <div className="settings-section-title" style={{ color: "var(--accent-200)" }}>終極目標</div>
              <div className="settings-pill-row">
                <button
                  className={
                    "settings-pill " +
                    (goalType === GOAL_TYPES.LOSS ? "active-loss" : "")
                  }
                  onClick={() => setGoalType(GOAL_TYPES.LOSS)}
                >
                  {GOAL_TYPE_DISPLAY_NAMES[GOAL_TYPES.LOSS]}
                </button>

                <button
                  className={
                    "settings-pill " +
                    (goalType === GOAL_TYPES.GAIN ? "active-gain" : "")
                  }
                  onClick={() => setGoalType(GOAL_TYPES.GAIN)}
                >
                  {GOAL_TYPE_DISPLAY_NAMES[GOAL_TYPES.GAIN]}
                </button>
              </div>
            </div>

            {/* 目標體重 */}
            <div className="settings-row-goal">
              <div className="settings-section-label">目標體重 (kg)</div>
              <input
                className={`settings-input ${goalWeightError ? 'settings-input--error' : ''}`}
                type="text"
                inputMode="decimal"
                placeholder="請輸入目標體重"
                value={goalWeight}
                onChange={(e) => {
                  const value = e.target.value;
                  // 只允許數字和小數點
                  if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
                    setGoalWeight(value);
                  }
                }}
                disabled={isGoalWeightRestricted}
                style={{ width: "65%" }}
              />
              {goalWeightError && (
                <div className="settings-error-message">{goalWeightError}</div>
              )}
            </div>

            {/* 目前體重（基準） */}
            <div className="settings-row-goal">
              <div className="settings-section-label">
                初始體重 (kg)
              </div>
              <input
                className={`settings-input ${baselineWeightError ? 'settings-input--error' : ''}`}
                type="text"
                inputMode="decimal"
                placeholder="請輸入現在的體重"
                value={baselineWeight}
                onChange={(e) => {
                  const value = e.target.value;
                  // 只允許數字和小數點
                  if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
                    setBaselineWeight(value);
                  }
                }}
                disabled={isBaselineWeightRestricted}
                style={{ width: "65%" }}
              />
              {baselineWeightError && (
                <div className="settings-error-message">{baselineWeightError}</div>
              )}
            </div>
            
            {/* 六個月限制提示訊息（統一顯示在終極目標區塊下）- 只在編輯模式顯示 */}
            {mode !== "init" && (
              <div style={{ 
                color: "var(--text-dim)", 
                fontSize: "var(--fs-caption)",
                marginTop: "var(--space-xs)",
                padding: "var(--space-xs)",
                lineHeight: "var(--lh-relaxed)"
              }}>
                {hasWeightRestriction 
                  ? "六個月內無法更改目標及初始體重，如需修改，請聯繫客服。"
                  : "目標體重和初始體重在設定後六個月內無法修改。"
                }
              </div>
            )}
            
            {/* 驗證錯誤訊息 */}
            {validationError && (
              <div style={{ 
                color: "var(--warn-400)", 
                fontSize: "var(--fs-caption)",
                marginTop: "var(--space-xs)",
                padding: "var(--space-xs)",
                background: "rgba(255, 193, 7, 0.1)",
                borderRadius: "var(--radius-sm)"
              }}>
                ⚠️ {validationError}
              </div>
            )}
          </section>

          {/* 基本資料：BMR/TDEE */}
          <section className="settings-section">
            <div className="settings-section-title">基礎代謝 BMR</div>
            <div className="settings-hint">自由填寫，填寫後可為您計算您的 BMR/TDEE 數據。</div>
            <div className="settings-label">性別</div>
            <div className="settings-pill-row">
                <button
                  className={
                    "settings-pill " +
                    (gender === "male" ? "male" : "")
                  }
                  onClick={() => setGender("male")}
                >
                  男
                </button>

                <button
                  className={
                    "settings-pill " +
                    (gender === "female" ? "female" : "")
                  }
                  onClick={() => setGender("female")}
                >
                  女
                </button>
              </div>

            <div className="settings-grid-2col">
              <div className="settings-row">
                <div className="settings-label">身高 (cm)</div>
                <input
                  className={`settings-input ${heightError ? 'settings-input--error' : ''}`}
                  type="text"
                  inputMode="decimal"
                  placeholder="例如 160"
                  value={height}
                  onChange={(e) => {
                    const value = e.target.value;
                    // 只允許數字和小數點
                    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
                      setHeight(value);
                    }
                  }}
                />
                {heightError && (
                  <div className="settings-error-message">{heightError}</div>
                )}
              </div>

              <div className="settings-row">
                <div className="settings-label">生日</div>
                <input
                  className="settings-input"
                  type="date"
                  placeholder="選擇生日"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div className="settings-row">
              <div className="settings-label">活動量</div>
              <div className="settings-hint" style={{ marginBottom: "var(--space-xs)" }}>
                主要用來估算每日消耗（TDEE）
              </div>
              <select
                className="settings-input"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                style={{ width: "100%" }}
              >
                {ACTIVITY_LEVEL_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* footer */}
          <div className="settings-footer-note">
            體重只會在個人頁面顯示，公開數據皆以變化量顯示，例如：-0.7kg / +0.4kg 。
          </div>

          <button
            className="settings-save-btn"
            onClick={handleSave}
            disabled={!canSubmit}
            style={{ opacity: !canSubmit ? 0.5 : 1 }}
          >
            儲存
          </button>
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirmModal && confirmModalConfig && (
        <ConfirmModal
          isOpen={showConfirmModal}
          icon={confirmModalConfig.icon}
          title={confirmModalConfig.title}
          message={confirmModalConfig.message}
          btnTop={confirmModalConfig.btnTop}
          btnBottom={confirmModalConfig.btnBottom}
          onClose={() => setShowConfirmModal(false)}
        />
      )}
    </>
  );
}

export default GoalSettingModal;
