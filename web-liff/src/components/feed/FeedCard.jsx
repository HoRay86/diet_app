import React, { useState, useRef } from 'react';
import { formatTimestamp } from '@/utils/date';
import WaterProgress from '../ui/WaterProgress';
import ReactionBar from '../ui/ReactionBar';
import CommentSection from './CommentSection';
import PhotoGrid from './PhotoGrid';

export default function FeedCard({
  record, currentUserId, onEdit, onDelete, onReact, onComment
}) {
  const isMine = record.user?.userId === currentUserId;
  const [showMenu, setShowMenu] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const menuRef = useRef(null);

  // 摘要/展開同格式：以「早餐/午餐/晚餐/放縱」區塊呈現
  const cheatList = [];
  if (record.cheat?.lateNight) cheatList.push(`宵夜 ${record.cheat.lateNight}`);
  if (record.cheat?.snack)     cheatList.push(`零食 ${record.cheat.snack}`);
  if (record.cheat?.drink)     cheatList.push(`飲料 ${record.cheat.drink}`);
  if (record.cheat?.alcohol)   cheatList.push(`酒 ${record.cheat.alcohol}`);

  // 点击外部关闭菜单
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const [cheatExpanded, setCheatExpanded] = useState(false);
  const hasCheat = cheatList.length > 0;

  return (
    <article className="feed-card">
      <div className="feed-hd">
        <div className="avatar">{record.user?.avatarInitial || '我'}</div>
        <div className="meta">
          <div className="name">{record.user?.displayName}</div>
          <WaterProgress waterMl={record.waterMl} goalMl={record.waterGoalMl}/>
          <div className="poop-line">排便：{record.poop ? '💩' : '❎'}</div>
        </div>
        <div className="ops" ref={menuRef}>
          {isMine && (
            <div className="ops-menu">
              <button className="edit-btn" onClick={()=>onEdit(record)}>✏️</button>
              {showMenu && (
                <div className="ops-menu-dropdown">
                  <button onClick={()=>{onEdit(record); setShowMenu(false);}}>編輯</button>
                  <button onClick={()=>{onDelete(record.recordId); setShowMenu(false);}}>刪除</button>
                </div>
              )}
            </div>
          )}
          <div className="time">{formatTimestamp(record.createdAt)}</div>
        </div>
      </div>
      {/* 照片區域 */}
      {record.photos && record.photos.length > 0 && (
        <PhotoGrid photos={record.photos} />
      )}

      {/* 文字區：縮減與展開同格式（這裡先直接顯示完整區塊） */}
      <div className="meal-block"><span className="lbl">早餐</span><span className="val">{record.breakfast || '—'}</span></div>
      <div className="meal-block"><span className="lbl">午餐</span><span className="val">{record.lunch || '—'}</span></div>
      <div className="meal-block"><span className="lbl">晚餐</span><span className="val">{record.dinner || '—'}</span></div>
      
      {hasCheat && (
        <div className="cheat-section">
          <button className="cheat-toggle" onClick={()=>setCheatExpanded(!cheatExpanded)}>
            <span>ㄏㄡˊ 有人在調皮</span>
            <span className={`cheat-arrow ${cheatExpanded ? 'expanded' : ''}`}>▼</span>
          </button>
          {cheatExpanded && (
            <div className="cheat-list">
              {record.cheat?.lateNight && (
                <div className="cheat-item">
                  <span className="lbl">宵夜</span>
                  <span className="val">{record.cheat.lateNight}</span>
                </div>
              )}
              {record.cheat?.snack && (
                <div className="cheat-item">
                  <span className="lbl">零食</span>
                  <span className="val">{record.cheat.snack}</span>
                </div>
              )}
              {record.cheat?.drink && (
                <div className="cheat-item">
                  <span className="lbl">飲料</span>
                  <span className="val">{record.cheat.drink}</span>
                </div>
              )}
              {record.cheat?.alcohol && (
                <div className="cheat-item">
                  <span className="lbl">酒</span>
                  <span className="val">{record.cheat.alcohol}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      {record.note && <div className="note-line">備註：{record.note}</div>}


      {/* 互動列：表情＋留言入口 */}
      <div className="feed-ft">
        <ReactionBar
          myReactionType={record.myReactionType}
          reactions={record.reactions}
          onPick={(type)=>onReact(record.recordId, type)}
        />
        <button 
          className="comment-btn"
          onClick={() => setShowComments(!showComments)}
        >
          💬 {record.commentsPreviewCount > 0 ? record.commentsPreviewCount : ''}
        </button>
      </div>
      
      {/* 留言區 */}
      {showComments && (
        <CommentSection
          comments={record.comments || []}
          currentUserId={currentUserId}
          onSubmit={(content) => {
            onComment?.(record.recordId, content);
            setShowComments(true); // 保持展开状态
          }}
        />
      )}
    </article>
  );
}
