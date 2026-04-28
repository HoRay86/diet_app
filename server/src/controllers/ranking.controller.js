import { supabase } from '../config/db.js';
import { getFridayOf, getLastFriday, isNewRankingCycle, getAcceptableDates, formatDate } from '../utils/date-utils.js';

/**
 * 獲取週排名
 * GET /api/ranking/weekly?fridayDate=2025-01-17&groupId=C1234567890
 */
export async function getWeeklyRanking(req, res) {
  try {
    const { fridayDate, groupId } = req.query;

    // 驗證參數
    if (!fridayDate) {
      return res.status(400).json({ error: 'fridayDate 參數必填' });
    }
    if (!groupId) {
      return res.status(400).json({ error: 'groupId 參數必填' });
    }

    // 1. 獲取群組所有成員
    const { data: groupData, error: groupError } = await supabase
      .from('groups')
      .select('id')
      .eq('line_group_id', groupId)
      .single();

    if (groupError || !groupData) {
      return res.status(404).json({ error: '群組不存在' });
    }

    const { data: members, error: membersError } = await supabase
      .from('group_members')
      .select('user_id')
      .eq('group_id', groupData.id);

    if (membersError) {
      console.error('查詢群組成員錯誤:', membersError);
      return res.status(500).json({ error: '查詢群組成員失敗' });
    }

    if (!members || members.length === 0) {
      return res.json({
        fridayDate,
        rankingList: [],
        noFridayRecordUsers: [],
        progressSeries: [],
        weeklyDeltasTable: [],
        goalProgressList: []
      });
    }

    // 2. 智能選擇要顯示的週五日期（統一整個群組使用同一個日期）
    // 邏輯：
    // - 如果已經進入新週期（週五 00:00 或 05:00 之後），顯示本週五的資料（允許遲到記錄：週六、週日）
    // - 如果還沒進入新週期，顯示上週五的資料（維持上週數據直到新週五到來）
    // - 重要：所有人使用同一個日期，個別用戶沒有記錄會被列為「無紀錄」，不會給他上週的資料
    const requestedFriday = fridayDate;
    const lastFriday = getLastFriday(requestedFriday);
    const today = new Date();
    const currentFriday = getFridayOf(today);
    
    // 判斷是否已經進入新的排名週期（週五 00:00 或 05:00 之後）
    const isNewCycle = isNewRankingCycle(requestedFriday, 5); // 週五早上 5:00 切換
    
    let displayFriday;
    let weekRecords = [];
    
    if (isNewCycle && formatDate(new Date(requestedFriday)) === currentFriday) {
      // 新週期：顯示本週五的資料（統一日期）
      displayFriday = requestedFriday;
      
      // 根據當前日期決定可以接受哪些記錄（分天截止邏輯）
      // - 週五：只接受週五的記錄
      // - 週六：接受週五、週六的記錄
      // - 週日：接受週五、週六、週日的記錄
      const acceptableDates = getAcceptableDates(requestedFriday, today);
      
      const { data: currentWeekRecords, error: currentWeekError } = await supabase
        .from('weight_records')
        .select('user_id, current_weight, change_amount, body_fat_pct, friday_date')
        .in('friday_date', acceptableDates);

      if (currentWeekError) {
        console.error('查詢本週體重記錄錯誤:', currentWeekError);
        return res.status(500).json({ error: '查詢本週體重記錄失敗' });
      }
      
      // 對於每個用戶，根據當前日期決定可以接受哪些記錄
      // 邏輯：分天截止，根據今天是週五、週六還是週日來決定
      const userRecordMap = new Map();
      const dayOfWeek = today.getDay(); // 0=週日, 1=週一, ..., 5=週五, 6=週六
      
      // 先收集所有記錄，按用戶和日期分組
      const userRecordsByDate = new Map(); // userId -> { friday: record, saturday: record, sunday: record }
      
      currentWeekRecords?.forEach(record => {
        const userId = record.user_id;
        const recordDate = new Date(record.friday_date);
        const fridayDateObj = new Date(requestedFriday);
        const daysDiff = Math.floor((recordDate - fridayDateObj) / (1000 * 60 * 60 * 24));
        
        // 只接受在 acceptableDates 中的記錄
        if (acceptableDates.includes(record.friday_date)) {
          if (!userRecordsByDate.has(userId)) {
            userRecordsByDate.set(userId, {});
          }
          
          const userRecords = userRecordsByDate.get(userId);
          if (daysDiff === 0) {
            userRecords.friday = record;
          } else if (daysDiff === 1) {
            userRecords.saturday = record;
          } else if (daysDiff === 2) {
            userRecords.sunday = record;
          }
        }
      });
      
      // 根據當前日期決定選擇邏輯
      userRecordsByDate.forEach((records, userId) => {
        if (dayOfWeek === 5) {
          // 週五：只接受週五的記錄
          if (records.friday) {
            userRecordMap.set(userId, records.friday);
          }
          // 如果週五沒有記錄，不接受週六、週日，列為「無紀錄」
        } else if (dayOfWeek === 6) {
          // 週六：接受週五、週六的記錄（優先週五）
          if (records.friday) {
            userRecordMap.set(userId, records.friday);
          } else if (records.saturday) {
            userRecordMap.set(userId, records.saturday);
          }
          // 如果週五、週六都沒有記錄，不接受週日，列為「無紀錄」
        } else if (dayOfWeek === 0) {
          // 週日：接受週五、週六、週日的記錄（優先週五 > 週六 > 週日）
          if (records.friday) {
            userRecordMap.set(userId, records.friday);
          } else if (records.saturday) {
            userRecordMap.set(userId, records.saturday);
          } else if (records.sunday) {
            userRecordMap.set(userId, records.sunday);
          }
          // 如果都沒有記錄，列為「無紀錄」
        } else {
          // 其他日子（週一～週四）：只接受週五的記錄
          if (records.friday) {
            userRecordMap.set(userId, records.friday);
          }
        }
      });
      
      weekRecords = Array.from(userRecordMap.values());
      
    } else {
      // 還沒進入新週期：顯示上週五的資料（維持上週數據）
      displayFriday = lastFriday;
      
      const { data: lastWeekRecords, error: lastWeekError } = await supabase
        .from('weight_records')
        .select('user_id, current_weight, change_amount, body_fat_pct, friday_date')
        .eq('friday_date', lastFriday);

      if (lastWeekError) {
        console.error('查詢上週體重記錄錯誤:', lastWeekError);
        return res.status(500).json({ error: '查詢上週體重記錄失敗' });
      }
      
      weekRecords = lastWeekRecords || [];
    }

    // 查詢上週五的體重記錄（用於計算變化量）
    const lastFridayForDelta = getLastFriday(displayFriday);
    const { data: lastWeekRecordsForDelta, error: lastWeekErrorForDelta } = await supabase
      .from('weight_records')
      .select('user_id, current_weight')
      .eq('friday_date', lastFridayForDelta);

    if (lastWeekErrorForDelta) {
      console.error('查詢上週體重記錄錯誤:', lastWeekErrorForDelta);
    }

    // 建立用戶 ID 到記錄的映射（使用實際要顯示的週五記錄）
    const currentWeekMap = new Map();
    weekRecords?.forEach(record => {
      currentWeekMap.set(record.user_id, record);
    });

    const lastWeekMap = new Map();
    lastWeekRecordsForDelta?.forEach(record => {
      lastWeekMap.set(record.user_id, record);
    });

    // 3. 獲取所有用戶資料
    const memberUserIds = members.map(m => m.user_id);
    
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, line_user_id, display_name, picture_url, goal, goal_weight_kg, initial_weight_kg, current_weight_kg')
      .in('id', memberUserIds);

    if (usersError) {
      console.error('查詢用戶資料錯誤:', usersError);
      return res.status(500).json({ error: '查詢用戶資料失敗' });
    }

    // 建立用戶 ID 到用戶資料的映射
    const usersMap = new Map();
    users?.forEach(user => {
      usersMap.set(user.id, user);
    });

    // 4. 計算排名列表
    const rankingList = [];
    const noFridayRecordUsers = [];
    
    // 檢查是否所有用戶都沒有記錄
    const hasAnyRecord = weekRecords && weekRecords.length > 0;

    members.forEach((member) => {
      const userId = member.user_id;
      const user = usersMap.get(userId);
      
      if (!user) return;

      const currentRecord = currentWeekMap.get(userId);
      
      if (!currentRecord) {
        // 沒有記錄
        noFridayRecordUsers.push({
          userId: user.line_user_id,
          displayName: user.display_name,
          goalTypeCode: user.goal === '減重' ? 'loss' : 'gain',
          goalTypeText: user.goal === '減重' ? '減重派' : '增重派'
        });
        return;
      }

      // 計算變化量（使用 weight_records 中的 change_amount）
      const weeklyDeltaKg = parseFloat(currentRecord.change_amount) || 0;

      rankingList.push({
        user: {
          userId: user.line_user_id,
          displayName: user.display_name,
          goalTypeCode: user.goal === '減重' ? 'loss' : 'gain',
          goalTypeText: user.goal === '減重' ? '減重派' : '增重派'
        },
        weeklyDeltaKg
      });
    });

    // 4. 排序排名列表
    // 減重目標：變化量越小越好（負值越大越好）
    // 增重目標：變化量越大越好（正值越大越好）
    rankingList.sort((a, b) => {
      const aGoal = a.user.goalTypeCode === 'loss' ? 'loss' : 'gain';
      const bGoal = b.user.goalTypeCode === 'loss' ? 'loss' : 'gain';
      
      if (aGoal === 'loss' && bGoal === 'loss') {
        // 都是減重：負值越大越好（變化量越小）
        return a.weeklyDeltaKg - b.weeklyDeltaKg;
      } else if (aGoal === 'gain' && bGoal === 'gain') {
        // 都是增重：正值越大越好（變化量越大）
        return b.weeklyDeltaKg - a.weeklyDeltaKg;
      } else {
        // 混合：按照「目標達成度」排序
        // 減重：負值越大越好，增重：正值越大越好
        const aScore = aGoal === 'loss' ? -a.weeklyDeltaKg : a.weeklyDeltaKg;
        const bScore = bGoal === 'loss' ? -b.weeklyDeltaKg : b.weeklyDeltaKg;
        return bScore - aScore;
      }
    });

    // 5. 計算趨勢圖（progressSeries）和週變化表格（weeklyDeltasTable）
    // 獲取所有成員的歷史週體重記錄（最近 6 週）
    
    // 計算最近 6 週的週五日期（從顯示的週五開始往前推）
    const fridays = [];
    const displayFridayDate = new Date(displayFriday);
    for (let i = 0; i < 6; i++) {
      const friday = new Date(displayFridayDate);
      friday.setDate(friday.getDate() - (i * 7));
      fridays.push(friday.toISOString().split('T')[0]);
    }
    
    // 查詢所有成員的歷史週體重記錄
    const { data: allWeightRecords, error: historyError } = await supabase
      .from('weight_records')
      .select('user_id, friday_date, change_amount, current_weight, week_number')
      .in('user_id', memberUserIds)
      .in('friday_date', fridays)
      .order('friday_date', { ascending: true });

    if (historyError) {
      console.error('查詢歷史體重記錄錯誤:', historyError);
    }

    // 建立用戶 ID 到歷史記錄的映射
    const historyMap = new Map();
    allWeightRecords?.forEach(record => {
      if (!historyMap.has(record.user_id)) {
        historyMap.set(record.user_id, []);
      }
      historyMap.get(record.user_id).push(record);
    });

    // 計算每個用戶的初始體重（用於計算累積變化）
    const initialWeightsMap = new Map();
    users?.forEach(user => {
      initialWeightsMap.set(user.id, parseFloat(user.initial_weight_kg) || 0);
    });

    // 先收集所有有數據的週數（從所有成員中收集）
    const allWeekLabels = new Set();
    const weekLabelToFriday = new Map();
    fridays.reverse().forEach((friday, index) => {
      const weekLabel = `W${6 - index}`;
      weekLabelToFriday.set(weekLabel, friday);
    });
    
    // 檢查哪些週數有數據（從所有成員的記錄中）
    allWeightRecords?.forEach(record => {
      const friday = record.friday_date;
      for (const [weekLabel, fridayDate] of weekLabelToFriday.entries()) {
        if (fridayDate === friday) {
          allWeekLabels.add(weekLabel);
          break;
        }
      }
    });
    
    // 將週數轉換為陣列並排序（從舊到新：W1, W2, ..., W6）
    const sortedWeekLabels = Array.from(allWeekLabels).sort((a, b) => {
      const numA = parseInt(a.replace('W', ''));
      const numB = parseInt(b.replace('W', ''));
      return numA - numB;
    });

    // 建立 progressSeries 和 weeklyDeltasTable
    const progressSeries = [];
    const weeklyDeltasTable = [];

    users?.forEach(user => {
      const userId = user.id;
      const lineUserId = user.line_user_id;
      const history = historyMap.get(userId) || [];
      const initialWeight = initialWeightsMap.get(userId) || 0;
      const goalTypeCode = user.goal === '減重' ? 'loss' : 'gain';
      const goalTypeText = user.goal === '減重' ? '減重派' : '增重派';

      // 計算累積變化量（從初始體重開始）
      let cumulativeChange = 0;
      const points = [];
      const deltasByWeek = [];

      // 建立週五日期到記錄的映射
      const recordByFriday = new Map();
      history.forEach(record => {
        recordByFriday.set(record.friday_date, record);
      });

      // 為所有有數據的週數生成完整的列表
      sortedWeekLabels.forEach(weekLabel => {
        const friday = weekLabelToFriday.get(weekLabel);
        const record = recordByFriday.get(friday);
        
        if (record) {
          cumulativeChange += parseFloat(record.change_amount) || 0;
          points.push({
            weekLabel,
            date: friday,
            cumulativeKg: parseFloat(cumulativeChange.toFixed(1))
          });
          deltasByWeek.push({
            weekLabel,
            deltaKg: parseFloat(record.change_amount) || 0
          });
        } else {
          // 沒有記錄，顯示 null（前端會顯示 "-"）
          deltasByWeek.push({
            weekLabel,
            deltaKg: null
          });
        }
      });

      // 計算總變化文字（只計算有記錄的週數）- 改為 +/- 格式
      const totalChange = cumulativeChange;
      const sign = totalChange >= 0 ? '+' : '';
      const totalText = points.length > 0 ? `${sign}${totalChange.toFixed(1)} kg` : '0.0 kg';

      // 只要有至少一個點，就加入 progressSeries
      if (points.length > 0) {
        progressSeries.push({
          user: {
            userId: lineUserId,
            displayName: user.display_name,
            goalTypeCode,
            goalTypeText
          },
          points,
          totalText
        });
      }

      // 所有成員都加入 weeklyDeltasTable（即使沒有記錄）
      weeklyDeltasTable.push({
        user: {
          userId: lineUserId,
          displayName: user.display_name
        },
        totalText: points.length > 0 ? totalText : '0.0 kg',
        deltasByWeek
      });
    });

    // 6. 計算目標進度（goalProgressList）- 統一使用週五記錄
    const goalProgressList = [];
    
    users?.forEach(user => {
      const userId = user.id;
      const lineUserId = user.line_user_id;
      const goalTypeCode = user.goal === '減重' ? 'loss' : 'gain';
      const goalTypeText = user.goal === '減重' ? '減重派' : '增重派';
      
      const goalWeight = parseFloat(user.goal_weight_kg) || 0;
      const initialWeight = parseFloat(user.initial_weight_kg) || 0;
      
      // 使用週五記錄的 current_weight（與每週變化表保持一致）
      const latestRecord = allWeightRecords
        ?.filter(r => r.user_id === userId)
        .sort((a, b) => new Date(b.friday_date) - new Date(a.friday_date))[0];
      
      // 如果沒有週五記錄，不顯示目標進度
      if (!latestRecord || !latestRecord.current_weight) {
        return;
      }
      
      const currentWeight = parseFloat(latestRecord.current_weight);
      
      if (goalWeight > 0 && initialWeight > 0) {
        let progressPct = 0;
        let remainText = '';
        
        if (goalTypeCode === 'loss') {
          // 減重：目標是從 initialWeight 減到 goalWeight
          const totalNeedToLose = initialWeight - goalWeight;
          const currentLost = initialWeight - currentWeight;
          progressPct = totalNeedToLose > 0 
            ? Math.min(100, Math.max(0, Math.round((currentLost / totalNeedToLose) * 100)))
            : 0;
          const remain = Math.max(0, totalNeedToLose - currentLost);
          remainText = remain > 0 ? `距離目標還差 ${remain.toFixed(1)}kg` : '已達成目標！🎉';
        } else {
          // 增重：目標是從 initialWeight 增到 goalWeight
          const totalNeedToGain = goalWeight - initialWeight;
          const currentGained = currentWeight - initialWeight;
          progressPct = totalNeedToGain > 0
            ? Math.min(100, Math.max(0, Math.round((currentGained / totalNeedToGain) * 100)))
            : 0;
          const remain = Math.max(0, totalNeedToGain - currentGained);
          remainText = remain > 0 ? `距離目標還差 ${remain.toFixed(1)}kg` : '已達成目標！🎉';
        }

        // 獲取最後更新時間（從最新的 weight_records）
        let lastUpdatedAt = null;
        let fridayDate = null;
        if (latestRecord) {
          // 格式化時間（從 friday_date 計算，假設是週五早上更新）
          const date = new Date(latestRecord.friday_date);
          lastUpdatedAt = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} 09:00`;
          fridayDate = latestRecord.friday_date;
        }

        goalProgressList.push({
          user: {
            userId: lineUserId,
            displayName: user.display_name,
            goalTypeCode,
            goalTypeText
          },
          progressPct,
          remainText,
          lastUpdatedAt,
          fridayDate // 用於顯示週五日期
        });
      }
    });

    // 按進度百分比排序（從高到低）
    goalProgressList.sort((a, b) => b.progressPct - a.progressPct);

    // 返回資料，使用實際顯示的週五日期
    res.json({
      fridayDate: displayFriday, // 使用實際顯示的週五日期
      rankingList,
      noFridayRecordUsers,
      progressSeries,
      weeklyDeltasTable,
      goalProgressList,
      // 額外資訊：標記是否所有用戶都沒有記錄
      isEmpty: !hasAnyRecord && noFridayRecordUsers.length === members.length
    });

  } catch (error) {
    console.error('獲取週排名錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

