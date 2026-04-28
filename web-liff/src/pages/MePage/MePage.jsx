import React, { useState, useEffect } from 'react';
import { getMyData, submitNewWeight, saveSettings } from '@/services/me.service';
import { fmtKg, fmtDeltaKg } from '../../utils/actionData';
import GoalSettingModal from '@/components/modals/GoalSettingModal';
import { useUser } from '@/contexts/UserContext';
import InfoTooltip from '@/components/ui/InfoTooltip';
import { Toast } from '@/components/ui/Toast';

const infoIcon = '/icons/info.png';

export default function MePage({ onSubmitNewWeight }){
  const { userId, refreshUser } = useUser();
  const [viewMode, setViewMode] = useState('chart'); // chart | table
  const [w, setW] = useState(''); 
  const [f, setF] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 從 API 獲取 MePage 完整資料
  useEffect(() => {
    async function loadMeData() {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await getMyData({ userId });
        setMe(data);
      } catch (err) {
        console.error('載入 MePage 資料失敗:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMeData();
  }, [userId]);

  if (loading) return <div className="page">載入中...</div>;
  if (error) return <div className="page">錯誤: {error}</div>;
  if (!me || !me.user) return <div className="page">無法載入資料</div>;

  const u = me.user;
  const warn = me.poopWarning;
  const save = async () => {
    if (!userId) return;
    try {
      await submitNewWeight({ userId, weightKg: Number(w) || null, bodyFatPct: Number(f) || null });
      setW(''); 
      setF('');
      Toast.success('已送出');
      
      // 重新載入資料
      const data = await getMyData({ userId });
      setMe(data);
      
      // 觸發父組件的回調（如果需要）
      if (onSubmitNewWeight) {
        onSubmitNewWeight(Number(w) || null, Number(f) || null);
      }
    } catch (error) {
      console.error('提交體重失敗:', error);
      Toast.fail('提交失敗，請稍後再試');
    }
  };

  return (
    <div className="page me">
      {/* 警示框 */}
      {warn?.needWarn && (
        <div className="me-warn">
          <b>提醒：</b>{warn.message}
        </div>
      )}

      {/* 四格摘要 */}
      <article className="me-card">
        <div className="title-row">
          <div className="name">{u.displayName}</div>
          <div className={`goal-tag ${u.goalTypeCode==='loss'?'loss':'gain'}`}>{u.goalTypeText}</div>
          <button className="me-settings-btn" onClick={()=>setShowSettings(true)}>⚙️</button>
        </div>
        <div className="me-stats-grid">
          <div className="me-stat-block">
            <div className="me-stat-label">現在體重</div>
            <div className="me-stat-value">{fmtKg(u.currentWeightKg)}</div>
          </div>
          <div className="me-stat-block">
            <div className="me-stat-label">
              上週五{u.lastWeekDate && <span className="me-stat-remind">({u.lastWeekDate})</span>}
            </div>
            <div className="me-stat-value me-stat-value--inline">
              {fmtKg(u.lastWeekWeightKg)}
              {u.weekFloatKg !== undefined && (
                <span className={`me-stat-delta ${u.weekFloatKg>0?'me-stat-delta--up':u.weekFloatKg<0?'me-stat-delta--down':'me-stat-delta--flat'}`}>
                  {fmtDeltaKg(u.weekFloatKg)}
                </span>
              )}
            </div>
          </div>
          <div className="me-stat-block">
            <div className="me-stat-label">本月變化</div>
            <div className="me-stat-value">{fmtDeltaKg(u.monthChangeKg)}</div>
          </div>
          <div className="me-stat-block">
            <div className="me-stat-label">目標體重</div>
            <div className="me-stat-value">
              <div className="me-stat-value-main">
                {fmtKg(u.goalWeightKg)}
                {u.goalProgress && u.goalProgress.remainKg > 0 && (
                  <span className="me-goal-progress-inline">
                    {u.goalProgress.remainText}
                  </span>
                )}
              </div>
              {u.goalProgress && u.goalProgress.remainKg === 0 && (
                <div className="me-goal-progress-text">
                  {u.goalProgress.remainText}
                </div>
              )}
            </div>
          </div>
        </div>
        {u.goalProgress && (
          <div className="me-goal-progress-bar">
            <div className="me-goal-progress-label">目標進度</div>
            <div className="me-goal-progress-row">
              <div className="me-goal-progress-track">
                <div 
                  className="me-goal-progress-fill" 
                  style={{width: `${u.goalProgress.progressPct}%`}}
                />
              </div>
              <div className="me-goal-progress-percent">{u.goalProgress.progressPct}%</div>
            </div>
          </div>
        )}
        {u.trendText && <div className="me-trend-text">{u.trendText}</div>}
      </article>

      {/* 核心數據 */}
      <article className="me-card">
        <div className="card-title">核心數據 (BMR/TDEE)</div>
        {/* <div className="settings-hint">
          TDEE Total Daily Energy Expenditure
          身體一整天所消耗掉的熱量。當攝取的卡路里 {'<'} TDEE，體重會下降。
        </div>
        <div className="settings-hint">
        基礎代謝率BMR 指的是一個人一天，在完全不活動的情況下，只維持呼吸心跳、新陳代謝、臟器正常運作所需消耗的熱量。
        </div> */}
        {u.bmr && u.tdee ? (
          <div className="me-stats-grid">
            <div className="me-stat-block">
              <div style={{ display: 'flex', flexDirection: 'row', gap: 'var(--space-xs)' }}>
                <div className="me-stat-label">基礎代謝 (BMR)</div>
                <InfoTooltip
                  content={"基礎代謝率 (BMR) 指的是一個人一天，在完全不活動的情況下，只維持呼吸心跳、新陳代謝、臟器正常運作所需消耗的熱量。"}
                  iconSrc={infoIcon}
                  // title="BMR 基礎代謝率"
                />
              </div>
              <div className="me-stat-value">{u.bmr} kcal</div>
            </div>
            <div className="me-stat-block">
              <div style={{ display: 'flex', flexDirection: 'row', gap: 'var(--space-xs)' }}>
                <div className="me-stat-label">每日總消耗 (TDEE)</div>
                <InfoTooltip 
                  content={"身體一整天所消耗掉的熱量。當攝取的卡路里 < TDEE，體重會下降。"}
                  iconSrc={infoIcon}
                  offsetX={20}
                  // title="TDEE（Total Daily Energy Expenditure） 每日總消耗"
                />
              </div>
              <div className="me-stat-value">{u.tdee} kcal</div>
            </div>
          </div>
        ) : (
          <div className="me-core-empty">尚未計算 BMR/TDEE。請到設定頁填寫身高、生日、活動量與目標喝水量。</div>
        )}
      </article>


      {/* 4. 記一筆新體重/體脂 */}
      <article className="me-card">
        <div className="card-title">記一筆新體重</div>
        <div className="me-weight-form">
          <div className="me-input-row">
            <div className="me-input-field">
              <label className="field-label" htmlFor="weight-input-new">
                <span>當前體重 (kg)</span>
              </label>
              <input
                id="weight-input-new"
                type="number"
                step="0.1"
                className="field-input"
                placeholder="必填"
                value={w}
                onChange={e=>setW(e.target.value)}
              />
            </div>
            <div className="me-input-field">
              <label className="field-label" htmlFor="fat-input-new">
                <span>體脂 (%) (選填)</span>
              </label>
              <input
                id="fat-input-new"
                type="number"
                step="0.1"
                className="field-input"
                placeholder="例如：25.5"
                value={f}
                onChange={e=>setF(e.target.value)}
              />
            </div>
          </div>
          <button className="btn-primary" disabled={!w} onClick={save}>新增紀錄</button>
        </div>
        <div className="me-note-text">排行榜只使用週五那筆數據；你的實際體重不會公開。</div>
      </article>

      {/* 5. 體重圖/表切換 */}
      <article className="me-card">
        <div className="chart-header">
          <div className="card-title">體重趨勢</div>
          {me.weightHistory && me.weightHistory.length > 1 && (
            <div className="view-toggle">
              <button className={`toggle-chip ${viewMode==='chart'?'active':''}`} onClick={()=>setViewMode('chart')}>📈 折線圖</button>
              <button className={`toggle-chip ${viewMode==='table'?'active':''}`} onClick={()=>setViewMode('table')}>📋 數值表格</button>
            </div>
          )}
        </div>
        {!me.weightHistory || me.weightHistory.length === 0 ? (
          <div className="info">尚未有體重記錄，開始記錄你的體重吧！</div>
        ) : me.weightHistory.length === 1 ? (
          <div className="info">
            <div>目前只有一筆記錄：</div>
            <div style={{ marginTop: 'var(--space-sm)' }}>
              <strong>{me.weightHistory[0].date}</strong> - {me.weightHistory[0].weightKg} kg
              {me.weightHistory[0].bodyFatPct && ` (體脂: ${me.weightHistory[0].bodyFatPct}%)`}
            </div>
            <div style={{ marginTop: 'var(--space-sm)', fontSize: 'var(--fs-caption)', color: 'var(--text-dim)' }}>
              繼續記錄更多體重，就能看到趨勢圖表了！
            </div>
          </div>
        ) : viewMode==='chart' ? (
          <div className="chart-placeholder">（折線圖占位，之後接 chart lib）</div>
        ) : (
          <div className="weight-table-wrapper">
            <table className="weight-table">
              <thead><tr><th>日期</th><th>體重(kg)</th><th>體脂(%)</th></tr></thead>
              <tbody>
                {me.weightHistory.map((row,i)=>(
                  <tr key={i}><td>{row.date}</td><td>{row.weightKg}</td><td>{row.bodyFatPct ?? '—'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      {/* 6. 水/睡/運動趨勢 */}
      <article className="me-card">
        <div className="card-title">生活習慣趨勢</div>
        {!me.wellnessHistory || me.wellnessHistory.length === 0 ? (
          <div className="info">
            尚未有生活習慣記錄
            <div style={{ marginTop: 'var(--space-xs)', fontSize: 'var(--fs-caption)', color: 'var(--text-dim)' }}>
              開始記錄你的喝水量、睡眠和運動，就能看到趨勢圖表了！
            </div>
          </div>
        ) : (
          <div className="chart-placeholder">（喝水量、睡眠時數、運動分鐘的趨勢圖占位）</div>
        )}
      </article>
      
      {/* Goal Setting Modal - 從 MePage 點擊設定按鈕打開 */}
      {showSettings && (
        <GoalSettingModal
          isOpen={showSettings}
          mode="edit" // 從 MePage 打開的都是編輯模式（已填寫過目標和初始體重）
          meData={me}
          onClose={() => {
            setShowSettings(false);
          }}
          onSave={async (data)=>{
            try {
              if (!userId) {
                Toast.fail('無法識別用戶，請重新登入');
                return;
              }
              
              // 調用 API 保存設定
              await saveSettings({ userId, payload: data });
              
              // 重新載入用戶資料（從 UserContext）
              await refreshUser();
              
              setShowSettings(false);
              Toast.success('設定已儲存！');
            } catch (error) {
              console.error('保存設定失敗:', error);
              Toast.fail('保存設定失敗，請稍後再試');
            }
          }}
        />
      )}
    </div>
  );
}

