// pages/RankingPage/RankingPage.jsx
import React, { useEffect, useState } from 'react';
import { getFridayOf } from '@/utils/date';
import { getWeeklyRanking, inlineSubmitFridayWeight } from '@/services/ranking.service';
import { CardWeeklyRanking, CardTrend, CardGoalProgress } from '../../components/ranking/RankingCard';
import { useUser } from '@/contexts/UserContext';
import QuickFillWeightModal from '@/components/modals/QuickFillWeightModal';
import { Toast } from '@/components/ui/Toast';

export default function RankingPage(){
  const { groupId, userId } = useUser(); // 從 Context 獲取 groupId 和 userId
  const friday = getFridayOf(new Date().toISOString().slice(0,10));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showQuickFillModal, setShowQuickFillModal] = useState(false);

  const loadRanking = async () => {
    if (!groupId) {
      setLoading(false);
      setError('無法獲取群組資訊');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const r = await getWeeklyRanking({ fridayDate: friday, groupId });
      setData(r);
    } catch (err) {
      console.error('載入排名資料失敗:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRanking();
  }, [friday, groupId]);

  const handleQuickFill = () => {
    if (!userId) {
      Toast.fail('無法獲取用戶資訊，請重新載入頁面');
      return;
    }
    setShowQuickFillModal(true);
  };

  const handleSubmitWeight = async (weightKg, bodyFatPct) => {
    if (!userId || !data) {
      throw new Error('無法獲取用戶資訊或資料');
    }

    await inlineSubmitFridayWeight({
      userId,
      fridayDate: data.fridayDate,
      weightKg,
      bodyFatPct,
    });

    Toast.success('體重記錄已提交');
    
    // 重新載入排名資料
    await loadRanking();
  };

  if (loading) return <div className="page">載入中...</div>;
  if (error) return <div className="page">錯誤: {error}</div>;
  if (!data) return <div className="page">無法載入資料</div>;

  // 檢查當前用戶是否已經填寫（在 rankingList 中）
  const hasCurrentUserRecord = userId && data.rankingList.some(
    item => item.user?.userId === userId
  );

  return (
    <div className="page ranking">
      <CardWeeklyRanking
        fridayDate={data.fridayDate}
        rankingList={data.rankingList}
        noFridayUsers={data.noFridayRecordUsers}
        isEmpty={data.isEmpty}
        hasCurrentUserRecord={hasCurrentUserRecord}
        onQuickFill={hasCurrentUserRecord ? null : handleQuickFill}
      />
      <CardTrend progressSeries={data.progressSeries} weeklyDeltasTable={data.weeklyDeltasTable}/>
      <CardGoalProgress list={data.goalProgressList} fridayDate={data.fridayDate}/>
      
      <QuickFillWeightModal
        isOpen={showQuickFillModal}
        fridayDate={data.fridayDate}
        onClose={() => setShowQuickFillModal(false)}
        onSubmit={handleSubmitWeight}
      />
    </div>
  );
}
