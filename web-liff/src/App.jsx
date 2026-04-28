import { useState, useEffect } from "react";
import { UserProvider, useUser } from "./contexts/UserContext.jsx";
import { saveSettings } from "./services/me.service";

import HeaderBar from "./components/header/HeaderBar.jsx"
import HelpModal from "./components/modals/HelpModal.jsx";
import GoalSettingModal from "./components/modals/GoalSettingModal.jsx";
import { ToastContainer, Toast } from "./components/ui/Toast.jsx";

import FeedPage from "./pages/FeedPage/FeedPage.jsx";
import RecordPage from "./pages/RecordPage/RecordPage.jsx";
import RankingPage from "./pages/RankingPage/RankingPage.jsx";
import MePage from "./pages/MePage/MePage.jsx";

// 從 URL 參數獲取初始頁面
function getInitialView() {
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view');
  
  // 驗證 view 參數是否有效
  const validViews = ['feed', 'record', 'ranking', 'me'];
  if (viewParam && validViews.includes(viewParam)) {
    return viewParam;
  }
  
  // 預設返回 feed
  return 'feed';
}

// App 內容組件（需要使用 UserContext）
function AppContent() {
  const { user, userData, loading, error, showGoalSettingModal, setShowGoalSettingModal, refreshUser, userId } = useUser();
  const [view, setView] = useState(getInitialView);      // 'feed' | 'record' | 'ranking' | 'me'
  const [showHelp, setShowHelp] = useState(false);

  // navigation
  const goTo = (nextView, dateStr = null) => {
    if (dateStr) {
      window.selectedDate = dateStr;
    }
    setView(nextView);
  };

  // handlers
  const handleRecordSubmit = () => {
    // TODO: call API to submit record
    // TODO: after success, maybe refresh feed data, then:
    setView("feed");
  };

  const handleNewWeightSubmit = () => {
    // TODO: call API to submit new weight
    // This affects MePage stats + Ranking
    // 可以從 MePage 的回調參數獲取數據
  };

  // 載入中或錯誤狀態
  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <div>載入中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <div style={{ color: 'red', marginBottom: '10px' }}>錯誤: {error}</div>
        <div style={{ fontSize: '12px', color: '#666' }}>
          請檢查環境變數設定或重新整理頁面
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <div>無法載入用戶資料</div>
      </div>
    );
  }

  // 將 user 資料轉換為 profile 格式（向後兼容 HeaderBar）
  const profile = {
    userId: user.userId,
    displayName: user.displayName,
    pictureUrl: user.pictureUrl,
    statusMessage: user.statusMessage,
  };

  return (
    <div className="app-shell">
      <HeaderBar
        view={view}
        profile={profile}
        onBack={() => goTo("feed")}
        onClose={() => {/* liff.closeWindow() in real app */}}
        onShowHelp={() => setShowHelp(true)}
        onShowRanking={() => goTo("ranking")}
        onShowMe={() => goTo("me")}
      />

      <main className="app-main">
        {view === "feed" && (
          <FeedPage
            onSelectDate={(dateStr) => {
              goTo("record", dateStr);
            }}
            onAddRecord={(dateStr) => goTo("record", dateStr)}
          />
        )}

        {view === "record" && (
          <RecordPage
            defaultDate={window.selectedDate || null}
            onCancel={() => goTo("feed")}
            onSubmit={handleRecordSubmit}
          />
        )}

            {view === "ranking" && (
              <RankingPage
                onBack={() => goTo("feed")}
                onInlineSubmitWeight={() => {
                  // call API, update ranking locally
                  // 參數可以從 RankingPage 內部獲取
                }}
              />
            )}

        {view === "me" && (
          <MePage
            onSubmitNewWeight={handleNewWeightSubmit}
          />
        )}
      </main>

      {showHelp && (
        <HelpModal onClose={() => setShowHelp(false)} />
      )}

      {/* 全域 GoalSettingModal：新會員第一次打開時顯示 */}
      {showGoalSettingModal && userData && (
        <GoalSettingModal
          isOpen={showGoalSettingModal}
          mode="init" // 第一次打開，使用 init 模式
          meData={{
            user: {
              displayName: userData.name || '',
              goalTypeCode: userData.goalType || null,
              goalTypeText: userData.goal === '減重' ? '減重派' : userData.goal === '增重' ? '增重派' : null,
              currentWeightKg: userData.currentWeightKg || userData.initialWeightKg || null,
              goalWeightKg: userData.goalWeightKg || null,
              initialWeightKg: userData.initialWeightKg || null,
              initialWeightSetAt: userData.initialWeightSetAt || null,
              goalWeightSetAt: userData.goalWeightSetAt || null,
              profile: {
                heightCm: userData.heightCm || null,
                birthDate: userData.birthDate || null,
                gender: userData.gender || null,
                activityLevel: userData.activityLevel || null,
              },
            },
          }}
          onClose={() => {
            // 新會員第一次打開時，不允許關閉（必須完成設定）
            // 但可以選擇允許關閉，這裡先允許
            setShowGoalSettingModal(false);
          }}
          onSave={async (data) => {
            try {
              if (!userId) {
                Toast.fail('無法識別用戶，請重新登入');
                return;
              }
              
              // 調用 API 保存設定
              await saveSettings({ userId, payload: data });
              
              // 重新載入用戶資料
              await refreshUser();
              
              // 關閉 modal
              setShowGoalSettingModal(false);
              Toast.success('設定已儲存！');
            } catch (error) {
              console.error('保存設定失敗:', error);
              Toast.fail('保存設定失敗，請稍後再試');
            }
          }}
        />
      )}

      {/* Toast Container */}
      <ToastContainer />
    </div>
  );
}

// App 根組件（提供 UserContext）
function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
