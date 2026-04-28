import React, { useState } from 'react';
// import { formatTimestamp } from '@/utils/date';

export default function CommentSection({ 
  comments = [], 
  currentUserId, 
  onSubmit 
}) {
  const [newComment, setNewComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      onSubmit(newComment.trim());
      setNewComment('');
    }
  };

  return (
    <div className="comment-section">
      {/* 如果有留言，顯示留言列表 */}
      {comments.length > 0 && (
        <div className="comment-list">
          {comments.map((comment, idx) => (
            <div key={idx} className="comment-item">
              <div className="comment-author">{comment.user?.displayName || '匿名'}</div>
              <div className="comment-content">{comment.content}</div>
              {/* 時間 */}
              {/* {comment.createdAt && (
                <div className="comment-time">{formatTimestamp(comment.createdAt)}</div>
              )} */}
            </div>
          ))}
        </div>
      )}
      
      {/* 輸入框 */}
      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="comment-input"
          placeholder="寫下留言..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        {newComment.trim() && (
          <button type="submit" className="comment-submit-btn">送出</button>
        )}
      </form>
    </div>
  );
}

