import React, { useEffect, useRef, useMemo } from 'react';
import { formatDate, ymd, isFutureDate, getSelectableRange } from '@/utils/date';

export default function DateStrip({ value, onChange }) {
  const today = ymd();
  const scrollRef = useRef(null);
  const selectedBtnRef = useRef(null);
  const { start, end } = getSelectableRange(today);

  // 產生從 start 到 end 的所有日期（用於滾動）
  const allDays = useMemo(() => {
  const days = [];
  let d = new Date(start);
  const endD = new Date(end);
  while (d <= endD) {
      const s = ymd(d);
    days.push(s);
    d.setDate(d.getDate()+1);
  }
    return days;
  }, [start, end]);

  // 當選中日期改變時，滾動到中間
  useEffect(() => {
    if (selectedBtnRef.current && scrollRef.current) {
      const scrollContainer = scrollRef.current;
      const selectedBtn = selectedBtnRef.current;
      
      const containerWidth = scrollContainer.offsetWidth;
      const btnLeft = selectedBtn.offsetLeft;
      const btnWidth = selectedBtn.offsetWidth;
      
      // 計算應該滾動到的位置（讓選中按鈕在容器中間）
      const scrollLeft = btnLeft - (containerWidth / 2) + (btnWidth / 2);
      
      scrollContainer.scrollTo({
        left: scrollLeft,
        behavior: 'smooth'
      });
    }
  }, [value]);

  const handleDateClick = (ds) => {
    // 只要在可選範圍內就可以選擇（包括未來日期，但限制在當月內）
    onChange(ds);
  };

  return (
    <div className="date-strip">
      <div className="month-label">{new Date(value).getFullYear()}年 {new Date(value).getMonth()+1}月</div>
      <div className="date-scroll" ref={scrollRef}>
        {allDays.map(ds => {
          const day = new Date(ds).getDay();
          const isFuture = isFutureDate(ds);
          const isSelected = ds === value;
          
          return (
            <button 
              key={ds}
              ref={isSelected ? selectedBtnRef : null}
              className={`date-btn ${isSelected?'isSelected':''} ${isFuture?'isFuture':''}`}
              onClick={()=>handleDateClick(ds)}
          >
              <div className="weekday">{['日','一','二','三','四','五','六'][day]}</div>
            <div className="dnum">{formatDate(ds).split('/')[1]}</div>
          </button>
          );
        })}
      </div>
    </div>
  );
}
