import React from 'react';

/**
 * 通用確認 Modal 組件
 * @param {Object} props
 * @param {boolean} props.isOpen - 是否顯示
 * @param {string|ReactNode} props.icon - 圖標（可以是 emoji、圖片 URL 或 React 組件）
 * @param {string} props.title - 標題
 * @param {string|ReactNode} props.message - 訊息內容
 * @param {Object} props.btnTop - 上方按鈕配置 { text, onClick, variant? }
 * @param {Object} props.btnBottom - 下方按鈕配置 { text, onClick, variant? }
 * @param {Function} props.onClose - 關閉回調（可選，點擊遮罩時觸發）
 */
function ConfirmModal({
  isOpen,
  icon,
  title,
  message,
  btnTop,
  btnBottom,
  onClose,
}) {
  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && onClose) {
      onClose();
    }
  };

  return (
    <div className="confirm-modal-overlay" onClick={handleOverlayClick}>
      <div className="confirm-modal-container">
        {/* Icon */}
        {icon && (
          <div className="confirm-modal-icon">
            {typeof icon === 'string' && icon.startsWith('http') ? (
              <img src={icon} alt="icon" />
            ) : (
              <span>{icon}</span>
            )}
          </div>
        )}

        {/* Title */}
        {title && (
          <div className="confirm-modal-title">{title}</div>
        )}

        {/* Message */}
        {message && (
          <div className="confirm-modal-message">{message}</div>
        )}

        {/* Buttons */}
        <div className="confirm-modal-buttons">
          {btnTop && (
            <button
              className={`confirm-modal-btn confirm-modal-btn--${btnTop.variant || 'primary'}`}
              onClick={btnTop.onClick}
            >
              {btnTop.text}
            </button>
          )}
          {btnBottom && (
            <button
              className={`confirm-modal-btn confirm-modal-btn--${btnBottom.variant || 'secondary'}`}
              onClick={btnBottom.onClick}
            >
              {btnBottom.text}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;


