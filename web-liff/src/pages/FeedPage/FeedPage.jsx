import React, { useEffect, useState } from 'react';
import { getDailyFeed, reactToRecord, commentOnRecord } from '@/services/feed.service';
import DateStrip from '@/components/feed/DateStrip';
import FeedCard from '@/components/feed/FeedCard';
import { isFutureDate } from '@/utils/date';
import { useUser } from '@/contexts/UserContext';

export default function FeedPage({ onAddRecord }){
  const { userId, groupId } = useUser(); // 從 Context 獲取 userId 和 groupId
  const [dateStr,setDateStr]=useState(()=>new Date().toISOString().slice(0,10));
  const [feed,setFeed]=useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ 
    if (!userId) return;
    
    const fetchFeed = async()=>{
      // 如果是未来日期，不call API
      if (isFutureDate(dateStr)) {
        setFeed(null);
        return;
      }
      setLoading(true);
      const data = await getDailyFeed({ date: dateStr, userId, groupId });
      setFeed(data);
      setLoading(false);
    };
    fetchFeed();
  },[dateStr, userId, groupId]);

  // 處理反應更新
  // reactions 數組包含所有反應統計（包含我的反應，總數已經包含我的）
  const handleReact = async (recordId, reactionType) => {
    if (!userId) return;
    await reactToRecord({ recordId, userId, reactionType });
    
    // 更新本地狀態
    setFeed(prevFeed => {
      if (!prevFeed) return prevFeed;
      
      return {
        ...prevFeed,
        dailyRecords: prevFeed.dailyRecords.map(record => {
          if (record.recordId !== recordId) return record;
          
          const oldReactionType = record.myReactionType;
          const oldReactions = [...(record.reactions || [])];
          
          // 移除舊的反應（如果有的話）
          let newReactions = oldReactions.map(r => {
            if (r.type === oldReactionType) {
              const newCount = r.count - 1;
              // 如果計數變成0，移除這個反應
              if (newCount <= 0) return null;
              return { ...r, count: newCount };
            }
            return r;
          }).filter(Boolean);
          
          // 添加新的反應（如果有的話）
          if (reactionType) {
            const existingReactionIndex = newReactions.findIndex(r => r.type === reactionType);
            if (existingReactionIndex >= 0) {
              // 如果反應已存在，增加計數（總數包含我的）
              newReactions[existingReactionIndex] = {
                ...newReactions[existingReactionIndex],
                count: newReactions[existingReactionIndex].count + 1
              };
            } else {
              // 如果反應不存在，添加新反應（我的反應計數為1）
              newReactions.push({ 
                type: reactionType, 
                count: 1
              });
            }
          }
          
          return {
            ...record,
            myReactionType: reactionType || null,
            reactions: newReactions
          };
        })
      };
    });
  };

  // 處理留言更新
  const handleComment = async (recordId, content) => {
    if (!userId) return;
    await commentOnRecord({ recordId, userId, content });
    
    // 更新本地狀態
    setFeed(prevFeed => {
      if (!prevFeed) return prevFeed;
      
      return {
        ...prevFeed,
        dailyRecords: prevFeed.dailyRecords.map(record => {
          if (record.recordId !== recordId) return record;
          
          const newComment = {
            user: { userId, displayName: '我' }, // 簡化，實際應從 profile 取得
            content,
            createdAt: new Date().toISOString()
          };
          
          const updatedComments = [...(record.comments || []), newComment];
          
          return {
            ...record,
            comments: updatedComments,
            commentsPreviewCount: updatedComments.length
          };
        })
      };
    });
  };

  const future = isFutureDate(dateStr);

  return (
    <div className="page feed">
      <DateStrip value={dateStr} onChange={setDateStr} />

      {future ? (
        <div className="info future-warning">選到未來日子，請選擇其他日子</div>
      ) : loading ? (
        <div className="page">載入中...</div>
      ) : feed ? (
        <>
          {feed.noRecordUsers?.length>0 && (
            <div className="banner no-record-banner">⚠️ 今天尚未紀錄飲食：{feed.noRecordUsers.join('、')}</div>
          )}

          {feed.dailyRecords?.length > 0 ? (
            <div className="list">
              {feed.dailyRecords.map(r=>(
                <FeedCard
                  key={r.recordId}
                  record={r}
                  currentUserId={userId}
                  onEdit={()=>{/* TODO */}}
                  onDelete={()=>{/* TODO */}}
                  onReact={handleReact}
                  onComment={handleComment}
                />
              ))}
            </div>
          ) : (
            <div className="info">今天還沒有紀錄</div>
          )}

          <button className="fab" onClick={()=>onAddRecord(feed.date)}>＋</button>
        </>
      ) : null}
    </div>
  );
}
