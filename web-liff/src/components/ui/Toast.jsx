/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect, useCallback } from 'react';
import './Toast.css';

// 使用 public 文件夾中的圖標（絕對路徑）
const successIcon = '/icons/success.png';
const failIcon = '/icons/fail.png';
const warningIcon = '/icons/warning.png';
const infoIcon = '/icons/info.png';

// Toast 管理器（內部實現，不導出）
class ToastManager {
  constructor() {
    this.listeners = [];
    this.toasts = [];
    this.toastId = 0;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => listener([...this.toasts]));
  }

  show(message, type = 'info', duration = 2500) {
    const id = ++this.toastId;
    const toast = {
      id,
      message,
      type,
      duration,
    };

    this.toasts.push(toast);
    this.notify();

    // 自動移除
    if (duration > 0) {
      setTimeout(() => {
        this.remove(id);
      }, duration);
    }

    return id;
  }

  remove(id) {
    this.toasts = this.toasts.filter(toast => toast.id !== id);
    this.notify();
  }

  clear() {
    this.toasts = [];
    this.notify();
  }

  success(message, duration = 2500) {
    return this.show(message, 'success', duration);
  }

  fail(message, duration = 2500) {
    return this.show(message, 'fail', duration);
  }

  warning(message, duration = 2500) {
    return this.show(message, 'warning', duration);
  }

  info(message, duration = 2500) {
    return this.show(message, 'info', duration);
  }

  hide(id) {
    this.remove(id);
  }
}

// 創建全局實例（內部使用）
const toastManager = new ToastManager();

// Toast 單個組件
function ToastItem({ toast, onClose }) {
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    // 顯示動畫
    setTimeout(() => setIsVisible(true), 10);

    // 進度條動畫
    if (toast.duration > 0) {
      const startTime = Date.now();
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 100 - (elapsed / toast.duration) * 100);
        setProgress(remaining);

        if (remaining <= 0) {
          clearInterval(interval);
        }
      }, 16); // ~60fps

      return () => clearInterval(interval);
    }
  }, [toast.duration]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(toast.id), 300); // 等待動畫完成
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return successIcon;
      case 'fail':
      case 'error':
        return failIcon;
      case 'warning':
        return warningIcon;
      case 'info':
        return infoIcon;
      default:
        return null;
    }
  };

  const getTypeClass = () => {
    return `toast-item--${toast.type}`;
  };

  return (
    <div className={`toast-item ${getTypeClass()} ${isVisible ? 'toast-item--visible' : ''}`}>
      <div className="toast-content">
        {getIcon() && (
          <img src={getIcon()} alt={toast.type} className="toast-icon" />
        )}
        <span className="toast-message">{toast.message}</span>
        <button className="toast-close" onClick={handleClose} aria-label="關閉">
          ×
        </button>
      </div>
      {toast.duration > 0 && (
        <div className="toast-progress">
          <div 
            className="toast-progress-bar" 
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

// Toast 容器組件
export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsubscribe = toastManager.subscribe(setToasts);
    return unsubscribe;
  }, []);

  const handleClose = useCallback((id) => {
    toastManager.remove(id);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onClose={handleClose} />
      ))}
    </div>
  );
}

// Toast 靜態調用 API（作為組件的命名導出）
export const Toast = {
  success: (message, duration) => toastManager.success(message, duration),
  fail: (message, duration) => toastManager.fail(message, duration),
  error: (message, duration) => toastManager.fail(message, duration), // error 直接調用 fail
  warning: (message, duration) => toastManager.warning(message, duration),
  info: (message, duration) => toastManager.info(message, duration),
  hide: (id) => toastManager.hide(id),
  clear: () => toastManager.clear(),
};

