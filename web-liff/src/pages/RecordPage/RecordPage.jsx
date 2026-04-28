import React, { useRef, useState } from 'react';
import { getSelectableRange, clampToSelectable } from '@/utils/date';
import { createRecord } from '@/services/feed.service';
import { useUser } from '@/contexts/UserContext';

export default function RecordPage({ defaultDate, onDone, onCancel }){
  const { userId, groupId } = useUser(); // 從 Context 獲取 userId 和 groupId
  const { start, end } = getSelectableRange();
  const [date,setDate]=useState(() => {
    if (defaultDate) {
      return clampToSelectable(defaultDate);
    }
    return clampToSelectable(new Date().toISOString().slice(0,10));
  });
  const [wellnessExpanded, setWellnessExpanded] = useState(false);

  const [breakfast,setBreakfast]=useState('');
  const [lunch,setLunch]=useState('');
  const [dinner,setDinner]=useState('');
  const [cheat,setCheat]=useState({ lateNight:'', snack:'', drink:'', alcohol:'', other:'' });
  const [waterMl,setWaterMl]=useState('');
  const [poop,setPoop]=useState(false);
  const [sleepHours,setSleepHours]=useState('');
  const [exercise,setExercise]=useState({ did:null, activity:'', durationMin:'' });
  const [weightKg,setWeightKg]=useState('');
  const [bodyFatPct,setBodyFatPct]=useState('');
  const [note,setNote]=useState('');
  const [photos,setPhotos]=useState([]);

  const fileRef = useRef(null);

  const onPickPhotos = e => {
    const files = Array.from(e.target.files||[]);
    setPhotos(prev=>[...prev, ...files]);
  };
  const removePhoto = (idx)=> setPhotos(prev=>prev.filter((_,i)=>i!==idx));

  const submit = async ()=>{
    if (!userId) {
      alert('無法獲取用戶資料，請重新載入頁面');
      return;
    }
    
    await createRecord({
      userId,
      groupId,
      date,
      meals:{breakfast,lunch,dinner},
      cheat,
      waterMl:Number(waterMl)||0,
      poop,
      wellness:{
        sleepHours:Number(sleepHours)||0,
        exercise:{ did:exercise.did === true, activity:exercise.activity, durationMin:Number(exercise.durationMin)||0 }
      },
      body:{
        weightKg: weightKg? Number(weightKg):null,
        bodyFatPct: bodyFatPct? Number(bodyFatPct):null
      },
      photos,
      note
    });
    onDone?.();
  };

  return (
    <div className="page record">
      <div className="record-wrapper">
        <div className="record-section">
          <div className="field-group">
            <label className="field-label">
              <span>日期</span>
            </label>
            <input 
              type="date" 
              className="field-input"
              value={date} 
              min={start} 
              max={end}
              onChange={e=>setDate(e.target.value)} 
            />
          </div>
        </div>

        <div className="card">
          <div className="card-title">今天吃什麼</div>
          <textarea placeholder="早餐" value={breakfast} onChange={e=>setBreakfast(e.target.value)} />
          <textarea placeholder="午餐" value={lunch} onChange={e=>setLunch(e.target.value)} />
          <textarea placeholder="晚餐" value={dinner} onChange={e=>setDinner(e.target.value)} />
          <details className="toggle">
            <summary className="cheat-summary">
              <span>今天是不是壞壞了</span>
              <span className="cheat-arrow">▼</span>
            </summary>
            <div className="cheat-grid">
              <input className="inline" placeholder="宵夜" value={cheat.lateNight} onChange={e=>setCheat({...cheat,lateNight:e.target.value})}/>
              <input className="inline" placeholder="零食" value={cheat.snack} onChange={e=>setCheat({...cheat,snack:e.target.value})}/>
              <input className="inline" placeholder="飲料" value={cheat.drink} onChange={e=>setCheat({...cheat,drink:e.target.value})}/>
              <input className="inline" placeholder="其他" value={cheat.other || ''} onChange={e=>setCheat({...cheat,other:e.target.value})}/>
            </div>
          </details>
        </div>

        <div className="card">
          <div className="card-title">食物照片</div>
          <input ref={fileRef} multiple accept="image/*" type="file" onChange={onPickPhotos} />
          <div className="photo-previews">
            {photos.map((f,i)=>(
              <div className="photo-preview" key={i}>
                <img src={URL.createObjectURL(f)} alt={f.name} className="photo-img" />
                <button className="photo-remove-btn" onClick={()=>removePhoto(i)}>✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* 飲水量和排便（獨立區塊，無標題） */}
        <div className="card">
          <div className="field-group">
            <label className="field-label">
              <span>飲水量</span>
              <span className="field-hint">ml</span>
            </label>
            <input 
              type="number" 
              className="field-input"
              placeholder="例如：2000" 
              value={waterMl} 
              onChange={e=>setWaterMl(e.target.value)} 
            />
          </div>

          <div className="field-group">
            <label className="field-label">
              <span>排便 💩</span>
            </label>
            <button 
              className={`toggle-btn ${poop?'toggle-btn--on':''}`} 
              onClick={()=>setPoop(!poop)}
            >
              {poop?'有 👍':'還沒 😵'}
            </button>
          </div>
        </div>

        {/* 開合區：睡眠、運動、身體數據、備註（新的card） */}
        <div className="card">
          <div className="wellness-collapsible">
            <button className="wellness-toggle" onClick={()=>setWellnessExpanded(!wellnessExpanded)}>
              <span>今日狀態</span>
              <span className={`wellness-arrow ${wellnessExpanded ? 'expanded' : ''}`}>▼</span>
            </button>
            
            {wellnessExpanded && (
              <div className="wellness-content">
                <div className="field-hint-small">填了可以幫忙更多關於你的數據</div>
                
                <div className="field-group">
                  <label className="field-label">
                    <span>睡眠</span>
                    <span className="field-hint">小時（選填）</span>
                  </label>
                  <input 
                    className="field-input" 
                    type="number" 
                    step="0.1" 
                    placeholder="例如：7.5" 
                    value={sleepHours} 
                    onChange={e=>setSleepHours(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">
                    <span>運動</span>
                    <span className="field-hint">（選填）</span>
                  </label>
                  <div className="exercise-toggle-row">
                    <button 
                      className={`exercise-toggle-btn ${exercise.did === true ? 'active' : ''}`}
                      onClick={()=>setExercise({...exercise,did:true})}
                    >
                      有
                    </button>
                    <button 
                      className={`exercise-toggle-btn ${exercise.did === false ? 'active' : ''}`}
                      onClick={()=>setExercise({...exercise,did:false, activity:'', durationMin:''})}
                    >
                      沒有
                    </button>
                  </div>
                  {exercise.did === true && (
                    <div className="exercise-details">
                      <input 
                        className="field-input" 
                        placeholder="活動（例：散步、慢跑）" 
                        value={exercise.activity} 
                        onChange={e=>setExercise({...exercise,activity:e.target.value})}
                      />
                      <input 
                        className="field-input" 
                        type="number" 
                        placeholder="運動時間（分鐘）" 
                        value={exercise.durationMin} 
                        onChange={e=>setExercise({...exercise,durationMin:e.target.value})}
                      />
                    </div>
                  )}
                </div>

                <div className="field-group">
                  <label className="field-label">
                    <span>身體數據</span>
                    <span className="field-hint">（選填）</span>
                  </label>
                  <div className="row">
                    <input className="inline" type="number" step="0.1" placeholder="體重 kg" value={weightKg} onChange={e=>setWeightKg(e.target.value)}/>
                    <input className="inline" type="number" step="0.1" placeholder="體脂 %" value={bodyFatPct} onChange={e=>setBodyFatPct(e.target.value)}/>
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">
                    <span>備註 / 心情</span>
                    <span className="field-hint">（選填，會顯示在 Feed）</span>
                  </label>
                  <textarea className="field-textarea" placeholder="今天的心得…" value={note} onChange={e=>setNote(e.target.value)} />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="record-actions">
          {onCancel && (
            <button className="btn-secondary" onClick={onCancel}>取消</button>
          )}
          <button className="btn-primary" onClick={submit}>送出</button>
        </div>
      </div>
    </div>
  );
}
