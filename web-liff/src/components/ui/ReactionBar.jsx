import React, { useRef, useState, useEffect } from 'react';

// 可選擇的表情符號集合
const REACTABLE_EMOJIS = ["👍", "💚", "🤔", "☠️", "💢"]; // 實際會儲存的表情符號
const TRIGGER_ICON = "➕"; // 切換圖標（用於添加反應）

export default function ReactionBar({ myReactionType, reactions=[], onPick }) {
  const timer = useRef(null);
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);
  const containerRef = useRef(null);
  
  // 長按邏輯：只有已選擇的 reaction 需要長按
  const startPress = (isMyReaction) => { 
    clearPress(); 
    // 如果是已選擇的反應，需要長按才顯示選單
    if (isMyReaction) {
      timer.current = setTimeout(() => setShowPicker(true), 350);
    }
  };
  
  const clearPress = () => { 
    if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
    }
  };

  // 短按邏輯：
  // 1. 如果已經有反應，短按則取消反應（移除），不顯示選單
  // 2. 如果沒有反應（➕），短按則直接顯示選單
  const handleShortTap = (isMyReaction) => {
    // 先清除長按計時器，避免觸發長按邏輯
    clearPress();
    
    if (showPicker) {
      setShowPicker(false);
      return;
    }
    
    // 如果已經有反應，短按則取消反應（移除），不顯示選單
    if (isMyReaction && myReactionType) {
      onPick(null);
      return; // 直接返回，不執行後續邏輯
    } 
    // 如果是 ➕（沒有反應），短按則直接顯示選單
    else if (!isMyReaction) {
      setShowPicker(true);
    }
  };

  // 合併我的反應和別人的反應統計
  // reactions 數組包含所有反應統計（總數已包含我的反應）
  const getMergedReactions = () => {
    const merged = new Map();
    
    // 先添加所有其他人的反應（排除我的反應類型）
    reactions.forEach(r => {
      if (r.type !== myReactionType) {
        merged.set(r.type, { type: r.type, count: r.count, isMine: false });
      }
    });
    
    // 如果有我的反應，檢查是否在 reactions 中
    if (myReactionType) {
      const myReactionInList = reactions.find(r => r.type === myReactionType);
      if (myReactionInList) {
        // 如果我的反應在列表中，使用總數（總數已包含我的）
        merged.set(myReactionType, { 
          type: myReactionType, 
          count: myReactionInList.count, 
          isMine: true 
        });
      } else {
        // 如果我的反應不在列表中，添加一個（計數為1）
        merged.set(myReactionType, { 
          type: myReactionType, 
          count: 1, 
          isMine: true 
        });
      }
    }
    
    return Array.from(merged.values());
  };

  const mergedReactions = getMergedReactions();

  // 點擊外部區域關閉選單
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showPicker && 
          pickerRef.current && 
          containerRef.current &&
          !pickerRef.current.contains(event.target) &&
          !containerRef.current.contains(event.target)) {
        setShowPicker(false);
      }
    };

    if (showPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showPicker]);

  return (
    <div className="react-row" ref={containerRef}>
      {/* 顯示所有反應（合併我的和別人的） */}
      {mergedReactions.map(r => {
        const isMine = r.isMine;
        return (
          <div
            key={r.type}
            className={isMine ? "react-action-btn mine" : "react-chip"}
            onMouseDown={() => startPress(isMine)}
            onMouseUp={() => { clearPress(); handleShortTap(isMine); }}
            onTouchStart={() => startPress(isMine)}
            onTouchEnd={() => { clearPress(); handleShortTap(isMine); }}
          >
            <span className="react-emoji">{r.type}</span>
            {r.count > 1 && <span className="react-count">{r.count}</span>}
          </div>
        );
      })}

      {/* 如果沒有我的反應，显示 ➕ toggle icon（點擊直接顯示選單） */}
      {!myReactionType && (
        <div 
          className="react-action-btn empty"
          onClick={() => setShowPicker(true)}
        >
          <span className="react-emoji">{TRIGGER_ICON}</span>
        </div>
      )}

      {/* 彈出選單 */}
      {showPicker && (
        <div className="react-picker" ref={pickerRef}>
          {REACTABLE_EMOJIS.map(e => (
            <button 
              key={e} 
              className={`react-pick-btn ${e === myReactionType ? 'active' : ''}`}
              onClick={() => { 
                setShowPicker(false); 
                onPick(e); 
              }}
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
