import { createContext, useContext, useState, useEffect } from 'react';
import liff from '@line/liff';
import { syncUser, getUser } from '@/services/user.service';

/**
 * 用戶資料 Context
 * 存儲 LINE 用戶資料和群組資訊，供整個應用使用
 */
const UserContext = createContext(null);

/**
 * 使用用戶資料的 Hook
 * @returns {Object} 用戶資料和相關方法
 */
export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}

/**
 * 用戶資料 Provider 組件
 */
export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null); // 完整的用戶資料（包含目標、體重等）
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showGoalSettingModal, setShowGoalSettingModal] = useState(false); // 是否顯示 GoalSettingModal

  // 初始化用戶資料
  useEffect(() => {
    async function initUser() {
      try {
        setLoading(true);
        setError(null);

        const liffId = import.meta.env.VITE_LIFF_ID;
        const isDevelopment = import.meta.env.DEV;
        
        // 開發模式：如果沒有 LIFF ID 或 LIFF 初始化失敗，使用模擬資料
        let profile = null;
        let context = null;
        let groupId = null;
        
        if (liffId) {
          try {
            // 初始化 LIFF
            await liff.init({ liffId });

            if (!liff.isLoggedIn()) {
              liff.login();
              return;
            }

            // 獲取 LINE Profile
            profile = await liff.getProfile();
            
            // 獲取 LIFF Context（可能包含 groupId）
            try {
              context = liff.getContext();
              groupId = context?.groupId || null;
            } catch (err) {
              console.warn('無法獲取 LIFF Context:', err);
            }
          } catch (liffError) {
            console.warn('LIFF 初始化失敗，使用開發模式:', liffError);
            if (isDevelopment) {
              // 開發模式：使用模擬資料
              profile = {
                userId: 'U1111111111',
                displayName: '開發測試用戶',
                pictureUrl: null,
                statusMessage: null,
              };
              groupId = 'C1234567890';
            } else {
              throw liffError;
            }
          }
        } else {
          if (isDevelopment) {
            // 開發模式：使用模擬資料
            console.warn('⚠️ VITE_LIFF_ID 未設定，使用開發模式');
            profile = {
              userId: 'U1111111111',
              displayName: '開發測試用戶',
              pictureUrl: null,
              statusMessage: null,
            };
            groupId = 'C1234567890';
          } else {
            throw new Error('VITE_LIFF_ID not found in environment variables');
          }
        }

        // 同步用戶資料到後端
        let syncedUser = null;
        try {
          const syncResult = await syncUser(profile);
          syncedUser = syncResult.user;
          console.log('✅ 用戶資料同步成功:', syncedUser);
        } catch (err) {
          console.error('⚠️ 用戶資料同步失敗:', err);
          // 開發模式下，如果 API 失敗，繼續使用模擬資料
          if (isDevelopment) {
            console.warn('開發模式：跳過用戶同步，使用模擬資料');
          }
          // 即使同步失敗，也繼續使用本地資料
        }

        // 獲取完整的用戶資料（包含目標、體重等）
        let fullUserData = null;
        let hasCompletedSetup = false;
        try {
          const userResult = await getUser(profile.userId);
          if (userResult.success && userResult.user) {
            fullUserData = userResult.user;
            hasCompletedSetup = userResult.user.hasCompletedSetup || false;
            console.log('✅ 用戶完整資料獲取成功:', fullUserData);
          }
        } catch (err) {
          console.error('⚠️ 獲取用戶完整資料失敗:', err);
          // 如果是 404，表示新會員
          if (err.message.includes('404') || err.message.includes('not found')) {
            hasCompletedSetup = false;
          }
          // 開發模式下，如果 API 失敗，繼續使用模擬資料
          if (isDevelopment && !err.message.includes('404') && !err.message.includes('not found')) {
            console.warn('開發模式：跳過用戶資料獲取，使用模擬資料');
          }
        }

        // 確保 profile 存在
        if (!profile) {
          throw new Error('無法獲取用戶資料');
        }

        // 組合用戶資料
        const userData = {
          // LINE 基本資料
          userId: profile.userId,
          displayName: profile.displayName,
          pictureUrl: profile.pictureUrl || null,
          statusMessage: profile.statusMessage || null,
          
          // 群組資訊
          groupId: groupId,
          
          // LIFF Context
          context: context,
          
          // 後端同步的用戶資料（如果有）
          dbUserId: syncedUser?.id || null,
        };

        setUser(userData);
        setUserData(fullUserData);
        
        // 如果未完成初始設定，顯示 GoalSettingModal
        if (!hasCompletedSetup) {
          setShowGoalSettingModal(true);
        }
        
        console.log('✅ 用戶資料初始化完成:', userData);
      } catch (err) {
        console.error('❌ 用戶資料初始化失敗:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initUser();
  }, []);

  // 更新用戶資料
  const updateUser = (updates) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  // 重新載入用戶資料
  const refreshUser = async () => {
    try {
      const profile = await liff.getProfile();
      let context = null;
      let groupId = null;
      
      try {
        context = liff.getContext();
        groupId = context?.groupId || null;
      } catch (err) {
        console.warn('無法獲取 LIFF Context:', err);
      }

      const syncResult = await syncUser(profile);
      
      // 獲取完整的用戶資料
      let fullUserData = null;
      try {
        const userResult = await getUser(profile.userId);
        if (userResult.success && userResult.user) {
          fullUserData = userResult.user;
        }
      } catch (err) {
        console.error('獲取用戶完整資料失敗:', err);
      }
      
      setUser({
        userId: profile.userId,
        displayName: profile.displayName,
        pictureUrl: profile.pictureUrl || null,
        statusMessage: profile.statusMessage || null,
        groupId: groupId,
        context: context,
        dbUserId: syncResult.user?.id || null,
      });
      setUserData(fullUserData);
    } catch (err) {
      console.error('重新載入用戶資料失敗:', err);
      throw err;
    }
  };

  const value = {
    user,
    userData, // 完整的用戶資料（包含目標、體重、BMR/TDEE 等）
    loading,
    error,
    updateUser,
    refreshUser,
    showGoalSettingModal,
    setShowGoalSettingModal,
    // 便利方法
    userId: user?.userId,
    displayName: user?.displayName,
    pictureUrl: user?.pictureUrl,
    groupId: user?.groupId,
    dbUserId: user?.dbUserId,
    hasCompletedSetup: userData?.hasCompletedSetup || false, // 是否已完成初始設定
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export default UserContext;


