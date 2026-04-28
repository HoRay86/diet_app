import React, { useState } from 'react';
import { Toast } from '@/components/ui/Toast';

/**
 * 快速填寫體重 Modal
 * @param {Object} props
 * @param {boolean} props.isOpen - 是否顯示
 * @param {string} props.fridayDate - 週五日期
 * @param {Function} props.onClose - 關閉回調
 * @param {Function} props.onSubmit - 提交回調 (weightKg, bodyFatPct) => Promise
 */
function QuickFillWeightModal({ isOpen, fridayDate, onClose, onSubmit }) {
  const [weightKg, setWeightKg] = useState('');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!weightKg || isNaN(parseFloat(weightKg))) {
      Toast.fail('請輸入有效的體重');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        parseFloat(weightKg),
        bodyFatPct ? parseFloat(bodyFatPct) : null
      );
      // 清空表單
      setWeightKg('');
      setBodyFatPct('');
      onClose();
    } catch (error) {
      console.error('提交體重失敗:', error);
      Toast.fail(error.message || '提交失敗，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="confirm-modal-overlay" onClick={handleOverlayClick}>
      <div className="confirm-modal-container">
        <div className="confirm-modal-title">填寫週五體重</div>
        <div className="confirm-modal-message">
          日期：{fridayDate}
        </div>
        
        <form onSubmit={handleSubmit} className="quick-fill-form">
          <div className="quick-fill-field">
            <label className="quick-fill-label">
              體重（公斤）<span className="quick-fill-required">*</span>
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="例如：65.5"
              className="quick-fill-input"
              required
              disabled={submitting}
            />
          </div>

          <div className="quick-fill-field">
            <label className="quick-fill-label">
              體脂率（%，選填）
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={bodyFatPct}
              onChange={(e) => setBodyFatPct(e.target.value)}
              placeholder="例如：20.5"
              className="quick-fill-input"
              disabled={submitting}
            />
          </div>

          <div className="confirm-modal-buttons">
            <button
              type="submit"
              className="confirm-modal-btn confirm-modal-btn--primary"
              disabled={submitting}
            >
              {submitting ? '提交中...' : '送出'}
            </button>
            <button
              type="button"
              className="confirm-modal-btn confirm-modal-btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default QuickFillWeightModal;

