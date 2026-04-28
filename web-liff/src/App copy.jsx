import { useState } from "react";
import { UserProvider, useUser } from "./contexts/UserContext.jsx";

import HeaderBar from "./components/header/HeaderBar.jsx"
import HelpModal from "./components/modals/HelpModal.jsx";
import GoalSettingModal from "./components/modals/GoalSettingModal.jsx";

import FeedPage from "./pages/FeedPage/FeedPage.jsx";
import RecordPage from "./pages/RecordPage/RecordPage.jsx";
import RankingPage from "./pages/RankingPage/RankingPage.jsx";
import MePage from "./pages/MePage/MePage.jsx";

// App 內容組件（需要使用 UserContext）
function AppContent() {
  const { user, loading, error } = useUser();
  const [view, setView] = useState("feed");      // 'feed' | 'record' | 'ranking' | 'me'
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
            profile={profile}
            onSubmitNewWeight={handleNewWeightSubmit}
            onOpenSettings={() => { /* open GoalSettingModal or navigate */ }}
          />
        )}
      </main>

      {showHelp && (
        <HelpModal onClose={() => setShowHelp(false)} />
      )}

      {/* GoalSettingModal 可以由 MePage 內部打開，也可以泡在外層 */}
      {/* <GoalSettingModal ... /> */}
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
