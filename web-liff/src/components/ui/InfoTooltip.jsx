import React, { useState, useRef, useEffect, useCallback } from 'react';

function InfoTooltip({ content, iconSrc, title, position = 'auto', offsetX = 0 }) {
  const [isOpen, setIsOpen] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ vertical: 'bottom', horizontal: 'center' });
  const buttonRef = useRef(null);
  const tooltipRef = useRef(null);

  // 計算 tooltip 位置
  const calculatePosition = useCallback(() => {
    if (!buttonRef.current || !tooltipRef.current) return;

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const padding = 16; // mobile 邊距
    
    // 預設位置
    let vertical = 'bottom';
    let horizontal = 'center';
    
    // 如果指定了位置，使用指定位置
    if (position !== 'auto') {
      if (position.includes('top')) vertical = 'top';
      if (position.includes('bottom')) vertical = 'bottom';
      if (position.includes('left')) horizontal = 'left';
      if (position.includes('right')) horizontal = 'right';
      if (position.includes('center')) horizontal = 'center';
    } else {
      // 自動計算垂直位置
      const spaceBelow = viewportHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      
      if (spaceBelow < tooltipRect.height + padding && spaceAbove > spaceBelow) {
        vertical = 'top';
      }
      
      // 自動計算水平位置 - mobile 優化
      const buttonCenterX = buttonRect.left + buttonRect.width / 2;
      const tooltipHalfWidth = tooltipRect.width / 2;
      
      // 檢查居中時是否會超出邊界
      const centerLeft = buttonCenterX - tooltipHalfWidth;
      const centerRight = buttonCenterX + tooltipHalfWidth;
      
      if (centerLeft < padding) {
        // 居中會超出左邊，靠左對齊（但保留邊距）
        horizontal = 'left';
      } else if (centerRight > viewportWidth - padding) {
        // 居中會超出右邊，靠右對齊（但保留邊距）
        horizontal = 'right';
      } else {
        // 空間足夠，居中對齊
        horizontal = 'center';
      }
    }
    
    setTooltipPosition({ vertical, horizontal });
  }, [position]);

  // 點擊按鈕切換顯示狀態
  const toggleTooltip = (e) => {
    e.stopPropagation(); // 阻止事件冒泡到父元素
    setIsOpen(prev => {
      const newState = !prev;
      if (newState) {
        // 延遲計算位置，確保 tooltip 已經渲染
        setTimeout(() => {
          calculatePosition();
        }, 0);
      }
      return newState;
    });
  };
  
  // 點擊頁面其他地方時關閉提示框 (類似 Modal 處理)
  useEffect(() => {
    const handleOutsideClick = (event) => {
      // 如果點擊的目標不在按鈕或提示框內，則關閉
      if (buttonRef.current && !buttonRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      // 視窗大小改變時重新計算位置
      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition, true);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('resize', calculatePosition);
      window.removeEventListener('scroll', calculatePosition, true);
    };
  }, [isOpen, calculatePosition]);

  // 當 tooltip 打開時，重新計算位置
  useEffect(() => {
    if (isOpen) {
      calculatePosition();
    }
  }, [isOpen, calculatePosition]);

  // 生成 tooltip 的 className
  const getTooltipClassName = () => {
    const classes = ['info-tooltip-box'];
    classes.push(`info-tooltip-box--${tooltipPosition.vertical}`);
    classes.push(`info-tooltip-box--${tooltipPosition.horizontal}`);
    return classes.join(' ');
  };

  // 生成箭頭的 className
  const getArrowClassName = () => {
    const classes = ['info-tooltip-arrow'];
    classes.push(`info-tooltip-arrow--${tooltipPosition.vertical}`);
    classes.push(`info-tooltip-arrow--${tooltipPosition.horizontal}`);
    return classes.join(' ');
  };

  return (
    <div className="info-tooltip-container" ref={buttonRef}>
      {/* 資訊圖示按鈕 */}
      <button className="me-stat-btn" onClick={toggleTooltip} aria-label={title || "資訊"}>
        <img src={iconSrc} alt="info icon" />
      </button>

      {/* 提示框本體 (Pop-up/Popover) */}
      {isOpen && (
        <div 
          className={getTooltipClassName()} 
          ref={tooltipRef}
          style={offsetX !== 0 ? { 
            transform: tooltipPosition.horizontal === 'center' 
              ? `translateX(calc(-50% + ${offsetX}px))` 
              : `translateX(${offsetX}px)`
          } : undefined}
        >
          {/* 三角形箭頭 */}
          <div className={getArrowClassName()}></div>
          
          {/* 內容 */}
          <div className="info-tooltip-content">
            {/* 標題 (可選) */}
            {title && <h4>{title}</h4>}
            {/* 內文，直接使用傳入的 React Element 或字串 */}
            <div className="settings-hint">{content}</div>
            
          </div>
        </div>
      )}
    </div>
  );
}

export default InfoTooltip;