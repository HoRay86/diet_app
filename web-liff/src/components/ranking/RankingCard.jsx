// components/ranking/RankingCards.jsx
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fmtDeltaKg } from '../../utils/actionData';
import InfoTooltip from '../ui/InfoTooltip';

export function CardWeeklyRanking({ 
  fridayDate, 
  rankingList=[], 
  noFridayUsers=[], 
  isEmpty=false, 
  hasCurrentUserRecord=false,
  onQuickFill 
}){
  // 判斷是否有人已填寫（根據 rankingList 是否有資料）
  const hasAnyRecord = rankingList.length > 0;
  
  // 如果所有用戶都沒有記錄，顯示空狀態（灰色樣式）
  if (isEmpty) {
    return (
      <article className="rk-card">
        <div className="rk-title">週五數據排名（{fridayDate}）</div>
        <div className="rk-empty">
          <div className="rk-empty-text">本週尚未有任何人填寫體重記錄</div>
          <div className="rk-empty-hint">請在週五填寫體重，就能看到排名了！</div>
          {!hasCurrentUserRecord && (
            <button className="rk-quick-fill-btn rk-quick-fill-btn-empty" onClick={onQuickFill}>立即填寫</button>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="rk-card">
      <div className="rk-title">週五數據排名（{fridayDate}）</div>
      {rankingList.length > 0 ? (
        rankingList.map((it,idx)=>(
          <div className="rk-row" key={it.user?.userId || idx}>
            <div className="rk-pos">{idx+1}.</div>
            <div className="rk-name">{it.user?.displayName} <span className="rk-goal">{it.user?.goalTypeText}</span></div>
            <div className="rk-delta">{fmtDeltaKg(it.weeklyDeltaKg)}</div>
          </div>
        ))
      ) : (
        <div className="rk-empty">
          <div className="rk-empty-text">本週尚未有排名資料</div>
        </div>
      )}
      {noFridayUsers.length > 0 && (
        <div className={`rk-warning ${hasAnyRecord ? 'rk-warning-has-record' : 'rk-warning-empty'}`}>
          <div className={`rk-warning-text ${hasAnyRecord ? '' : 'rk-warning-text-empty'}`}>
            ⚠️ 無紀錄：{noFridayUsers.map(u=>u.displayName).join('、')}
          </div>
          {!hasCurrentUserRecord && (
            <button 
              className={`rk-quick-fill-btn ${hasAnyRecord ? '' : 'rk-quick-fill-btn-empty'}`} 
              onClick={onQuickFill}
            >
              立即填寫
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export function CardTrend({ progressSeries=[], weeklyDeltasTable=[] }){
  // 將 progressSeries 轉換為 recharts 需要的格式
  const chartData = useMemo(() => {
    if (!progressSeries || progressSeries.length === 0) return [];
    
    // 收集所有週標籤（從所有用戶的數據中）
    const allWeekLabels = new Set();
    progressSeries.forEach(series => {
      series.points?.forEach(point => {
        if (point.weekLabel) allWeekLabels.add(point.weekLabel);
      });
    });
    
    // 排序週標籤（W1, W2, W3, ...）
    const sortedWeekLabels = Array.from(allWeekLabels).sort((a, b) => {
      const numA = parseInt(a.replace('W', ''));
      const numB = parseInt(b.replace('W', ''));
      return numA - numB;
    });
    
    // 為每個週標籤創建一個數據點
    return sortedWeekLabels.map(weekLabel => {
      const dataPoint = { week: weekLabel };
      progressSeries.forEach(series => {
        const point = series.points?.find(p => p.weekLabel === weekLabel);
        // 使用用戶 ID 作為 key，避免重名問題
        dataPoint[series.user.userId] = point ? point.cumulativeKg : null;
      });
      return dataPoint;
    });
  }, [progressSeries]);
  
  // 定義每個用戶的顏色（使用設計系統的顏色，確保在深色主題下可見）
  const colors = [
    '#FF6B6B',  // 紅色
    '#4ECDC4',  // 青色
    '#FFE66D',  // 黃色
    '#95E1D3',  // 淺青色
    '#F38181',  // 粉紅色
    '#AA96DA'   // 紫色
  ];
  
  return (
    <article className="rk-card">
      <div className="rk-title">群組趨勢（Y 軸：累積已減/已增）</div>
      <div className="rk-trend-chart">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart 
              data={chartData} 
              margin={{ top: 20, right: 20, left: -10, bottom: 20 }}
            >
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="rgba(255,255,255,0.1)" 
                vertical={false}
              />
              <XAxis 
                dataKey="week" 
                stroke="rgba(255,255,255,0.5)"
                tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                tickLine={{ stroke: 'rgba(255,255,255,0.3)' }}
              />
              <YAxis 
                stroke="rgba(255,255,255,0.5)"
                tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                tickLine={{ stroke: 'rgba(255,255,255,0.3)' }}
                tickFormatter={(value) => `${value >= 0 ? '+' : ''}${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(20, 20, 20, 0.98)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px',
                  color: '#fff',
                  padding: '8px 12px'
                }}
                labelStyle={{ 
                  color: '#fff', 
                  marginBottom: '6px',
                  fontWeight: 600,
                  fontSize: '13px'
                }}
                itemStyle={{ 
                  color: '#fff',
                  fontSize: '12px',
                  padding: '2px 0'
                }}
                formatter={(value, name) => {
                  if (value === null || value === undefined) return ['無數據', ''];
                  const series = progressSeries.find(s => s.user.userId === name);
                  return [`${value >= 0 ? '+' : ''}${value} kg`, series?.user.displayName || name];
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '15px' }}
                iconType="line"
                iconSize={12}
                formatter={(value) => {
                  const series = progressSeries.find(s => s.user.userId === value);
                  return series ? `${series.user.displayName} (${series.totalText})` : value;
                }}
                style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}
              />
              {progressSeries.map((series, index) => (
                <Line
                  key={series.user.userId}
                  type="monotone"
                  dataKey={series.user.userId}
                  stroke={colors[index % colors.length]}
                  strokeWidth={2.5}
                  dot={{ 
                    r: 5, 
                    fill: colors[index % colors.length],
                    strokeWidth: 2,
                    stroke: 'rgba(20, 20, 20, 0.8)'
                  }}
                  activeDot={{ 
                    r: 7,
                    fill: colors[index % colors.length],
                    strokeWidth: 2,
                    stroke: '#fff'
                  }}
                  connectNulls={false}
                  name={series.user.displayName}
                  animationDuration={500}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="rk-trend-empty">尚無趨勢數據</div>
        )}
      </div>
      <div className="rk-subtitle">每週變化表</div>
      <div className="rk-table-scroll">
        <table className="rk-table">
          <thead>
            <tr>
              <th className="rk-table-col-name">成員</th>
              <th className="rk-table-col-total">total</th>
              {weeklyDeltasTable.length > 0 && (() => {
                // 使用第一個用戶的週數作為基準（所有用戶應該有相同的週數）
                const baseWeeks = weeklyDeltasTable[0]?.deltasByWeek || [];
                // 建立週標籤到索引的映射，確保順序一致
                const weekOrderMap = new Map();
                baseWeeks.forEach((w, idx) => {
                  weekOrderMap.set(w.weekLabel, idx);
                });
                // 反轉順序：從最新週期（W6）到最舊（W1）
                const reversedWeeks = [...baseWeeks].reverse();
                const latestWeekIndex = 0; // 反轉後，最新週期在第一位
                return reversedWeeks.map((w, idx) => {
                  const isLatest = idx === latestWeekIndex;
                  return (
                    <th 
                      key={`header-${w.weekLabel}`} 
                      className={isLatest ? 'rk-table-col-latest' : ''}
                    >
                      {w.weekLabel}
                    </th>
                  );
                });
              })()}
            </tr>
          </thead>
          <tbody>
            {weeklyDeltasTable.map(row=>{
              const weeks = row.deltasByWeek || [];
              // 確保順序與表頭一致：使用第一個用戶的順序作為基準
              const baseWeeks = weeklyDeltasTable[0]?.deltasByWeek || [];
              const weekOrderMap = new Map();
              baseWeeks.forEach((w, idx) => {
                weekOrderMap.set(w.weekLabel, idx);
              });
              // 按照基準順序排序，然後反轉
              const sortedWeeks = [...weeks].sort((a, b) => {
                const idxA = weekOrderMap.get(a.weekLabel) ?? 999;
                const idxB = weekOrderMap.get(b.weekLabel) ?? 999;
                return idxA - idxB;
              });
              const reversedWeeks = sortedWeeks.reverse();
              const latestWeekIndex = 0; // 反轉後，最新週期在第一位
              return (
                <tr key={row.user.userId}>
                  <td className="rk-table-col-name">{row.user.displayName}</td>
                  <td className="rk-table-col-total">{row.totalText}</td>
                  {reversedWeeks.map((w, idx) => {
                    const isLatest = idx === latestWeekIndex;
                    return (
                      <td 
                        key={`${row.user.userId}-${w.weekLabel}`}
                        className={isLatest ? 'rk-table-col-latest' : ''}
                      >
                        {w.deltaKg === null || w.deltaKg === undefined ? '-' : fmtDeltaKg(w.deltaKg)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export function CardGoalProgress({ list=[], fridayDate }){
  const infoIcon = '/icons/info.png';
  
  return (
    <article className="rk-card">
      <div className="rk-title">
        目標進度
        {fridayDate && (
          <span className="rk-title-meta">
            <span className="rk-title-date">（{fridayDate}）</span>
            <InfoTooltip
              iconSrc={infoIcon}
              title="目標進度說明"
              content="此進度基於週五體重記錄計算。如需查看最新體重，請前往「我的」頁面。"
              position="bottom"
            />
          </span>
        )}
      </div>
      {list.map(u=>(
        <div className="gp-row" key={u.user.userId}>
          <div className="gp-header">
            <div className="gp-name">{u.user.displayName} <span className="rk-goal">{u.user.goalTypeText}</span></div>
          </div>
          <div className="gp-bar"><div className="gp-fill" style={{width:`${u.progressPct}%`}}/></div>
          <div className="gp-hint">{u.remainText}</div>
        </div>
      ))}
    </article>
  );
}
