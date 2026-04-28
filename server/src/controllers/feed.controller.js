import { supabase } from '../config/db.js';

/**
 * 獲取某一天的 Feed 數據
 * GET /api/feed/daily?date=2025-01-15&userId=U123&groupId=C456
 * 
 * Query Params:
 * - date: string (YYYY-MM-DD)
 * - userId: string (LINE userId)
 * - groupId: string (LINE groupId)
 */
export async function getDailyFeed(req, res) {
  try {
    const { date, userId: lineUserId, groupId: lineGroupId } = req.query;

    if (!date || !lineUserId || !lineGroupId) {
      return res.status(400).json({
        error: 'Missing required parameters',
        message: 'date, userId, and groupId are required',
      });
    }

    // 1. 查找群組
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('id')
      .eq('line_group_id', lineGroupId)
      .single();

    if (groupError || !group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // 2. 查找群組所有成員
    const { data: groupMembers, error: membersError } = await supabase
      .from('group_members')
      .select('user_id')
      .eq('group_id', group.id);

    if (membersError) {
      console.error('查詢群組成員錯誤:', membersError);
      return res.status(500).json({ error: 'Failed to fetch group members' });
    }

    const memberUserIds = groupMembers.map(m => m.user_id);

    if (memberUserIds.length === 0) {
      return res.json({
        date,
        noRecordUsers: [],
        dailyRecords: [],
      });
    }

    // 3. 獲取所有成員當天的記錄
    const { data: dailyRecords, error: recordsError } = await supabase
      .from('daily_records')
      .select(`
        id,
        user_id,
        record_date,
        breakfast,
        lunch,
        dinner,
        note,
        water_ml,
        water_goal_ml,
        poop,
        created_at,
        users!inner(
          id,
          line_user_id,
          display_name,
          picture_url,
          goal
        )
      `)
      .eq('record_date', date)
      .in('user_id', memberUserIds)
      .order('created_at', { ascending: false });

    if (recordsError) {
      console.error('查詢每日記錄錯誤:', recordsError);
      return res.status(500).json({ error: 'Failed to fetch daily records' });
    }

    // 4. 獲取所有記錄的相關資料（照片、反應、留言）
    const recordIds = dailyRecords.map(r => r.id);

    // 獲取照片
    const { data: photos } = await supabase
      .from('photos')
      .select('daily_record_id, photo_url, photo_order')
      .in('daily_record_id', recordIds)
      .order('photo_order', { ascending: true });

    // 獲取反應（需要當前用戶的 line_user_id 來判斷 myReactionType）
    const { data: currentUser } = await supabase
      .from('users')
      .select('id')
      .eq('line_user_id', lineUserId)
      .single();

    const { data: reactions } = await supabase
      .from('reactions')
      .select('daily_record_id, user_id, reaction_type')
      .in('daily_record_id', recordIds);

    // 獲取留言（只取前幾條作為預覽，或全部）
    const { data: comments } = await supabase
      .from('comments')
      .select(`
        daily_record_id,
        content,
        created_at,
        users!inner(
          line_user_id,
          display_name
        )
      `)
      .in('daily_record_id', recordIds)
      .order('created_at', { ascending: true });

    // 獲取放縱區記錄（meal_records where is_cheat = true）
    const { data: cheatMeals } = await supabase
      .from('meal_records')
      .select('daily_record_id, meal_type, content')
      .in('daily_record_id', recordIds)
      .eq('is_cheat', true);

    // 5. 處理資料結構
    const photosMap = {};
    photos?.forEach(photo => {
      if (!photosMap[photo.daily_record_id]) {
        photosMap[photo.daily_record_id] = [];
      }
      photosMap[photo.daily_record_id].push(photo.photo_url);
    });

    const reactionsMap = {};
    const myReactionsMap = {};
    reactions?.forEach(reaction => {
      const recordId = reaction.daily_record_id;
      if (!reactionsMap[recordId]) {
        reactionsMap[recordId] = {};
      }
      if (!reactionsMap[recordId][reaction.reaction_type]) {
        reactionsMap[recordId][reaction.reaction_type] = 0;
      }
      reactionsMap[recordId][reaction.reaction_type]++;
      
      // 記錄當前用戶的反應
      if (currentUser && reaction.user_id === currentUser.id) {
        myReactionsMap[recordId] = reaction.reaction_type;
      }
    });

    const commentsMap = {};
    comments?.forEach(comment => {
      const recordId = comment.daily_record_id;
      if (!commentsMap[recordId]) {
        commentsMap[recordId] = [];
      }
      commentsMap[recordId].push({
        user: {
          userId: comment.users.line_user_id,
          displayName: comment.users.display_name,
        },
        content: comment.content,
        createdAt: comment.created_at,
      });
    });

    const cheatMap = {};
    cheatMeals?.forEach(meal => {
      const recordId = meal.daily_record_id;
      if (!cheatMap[recordId]) {
        cheatMap[recordId] = {};
      }
      // 根據 meal_type 分類
      if (meal.meal_type === '宵夜') cheatMap[recordId].lateNight = meal.content;
      else if (meal.meal_type === '零食') cheatMap[recordId].snack = meal.content;
      else if (meal.meal_type === '飲料') cheatMap[recordId].drink = meal.content;
      else if (meal.meal_type === '酒') cheatMap[recordId].alcohol = meal.content;
      else if (meal.meal_type === '其他') cheatMap[recordId].other = meal.content;
    });

    // 6. 組裝返回數據
    const formattedRecords = dailyRecords.map(record => {
      const recordId = record.id;
      const user = record.users;
      
      // 轉換反應數據格式
      const reactionsList = Object.entries(reactionsMap[recordId] || {}).map(([type, count]) => ({
        type,
        count,
      }));

      // 判斷目標類型（資料庫存 '減重'/'增重'，API 返回 'loss'/'gain'）
      const goalTypeCode = user.goal === '減重' ? 'loss' : user.goal === '增重' ? 'gain' : null;
      const goalTypeText = user.goal === '減重' ? '減重派' : user.goal === '增重' ? '增重派' : '';

      return {
        recordId,
        user: {
          userId: user.line_user_id,
          displayName: user.display_name,
          avatarUrl: user.picture_url || null,
          avatarInitial: user.display_name?.[0] || '?',
          goalTypeCode, // 'loss' 或 'gain'
          goalTypeText, // '減重派' 或 '增重派'
        },
        breakfast: record.breakfast || '',
        lunch: record.lunch || '',
        dinner: record.dinner || '',
        cheat: Object.keys(cheatMap[recordId] || {}).length > 0 ? cheatMap[recordId] : null,
        note: record.note || '',
        waterMl: record.water_ml || 0,
        waterGoalMl: record.water_goal_ml || 2000,
        poop: record.poop || false,
        photos: photosMap[recordId] || [],
        reactions: reactionsList,
        myReactionType: myReactionsMap[recordId] || null,
        commentsPreviewCount: (commentsMap[recordId] || []).length,
        comments: commentsMap[recordId] || [],
        createdAt: record.created_at,
      };
    });

    // 7. 找出沒有記錄的用戶
    const recordedUserIds = dailyRecords.map(r => r.user_id);
    const { data: allMembers } = await supabase
      .from('users')
      .select('id, display_name')
      .in('id', memberUserIds);

    const noRecordUsers = allMembers
      ?.filter(u => !recordedUserIds.includes(u.id))
      .map(u => u.display_name)
      .filter(Boolean) || [];

    res.json({
      date,
      noRecordUsers,
      dailyRecords: formattedRecords,
    });
  } catch (error) {
    console.error('getDailyFeed 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * 創建新的每日記錄
 * POST /api/feed/records
 * 
 * Body: {
 *   userId: string,           // LINE userId
 *   groupId: string,          // LINE groupId (可選，用於確保用戶在群組中)
 *   date: string,             // 日期 (YYYY-MM-DD)
 *   meals: {                  // 餐飲
 *     breakfast?: string,
 *     lunch?: string,
 *     dinner?: string
 *   },
 *   cheat: {                  // 放縱區記錄
 *     lateNight?: string,
 *     snack?: string,
 *     drink?: string,
 *     alcohol?: string,
 *     other?: string
 *   },
 *   waterMl?: number,         // 飲水量
 *   poop?: boolean,           // 是否排便
 *   wellness: {               // 健康狀態
 *     sleepHours?: number,
 *     exercise: {
 *       did?: boolean,
 *       activity?: string,
 *       durationMin?: number
 *     }
 *   },
 *   body: {                   // 身體數據
 *     weightKg?: number,
 *     bodyFatPct?: number
 *   },
 *   photos?: File[],          // 照片文件（前端需要先上傳到存儲服務）
 *   photoUrls?: string[],     // 或者直接提供照片 URL
 *   note?: string             // 備註
 * }
 */
export async function createRecord(req, res) {
  try {
    const {
      userId: lineUserId,
      groupId: lineGroupId,
      date,
      meals = {},
      cheat = {},
      waterMl = 0,
      poop = false,
      wellness = {},
      body = {},
      photoUrls = [],
      note = '',
    } = req.body;

    // 驗證必填欄位
    if (!lineUserId || !date) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'userId and date are required',
      });
    }

    // 1. 查找用戶
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, water_goal_ml')
      .eq('line_user_id', lineUserId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 2. 如果提供了 groupId，確保用戶在群組中
    if (lineGroupId) {
      const { data: group } = await supabase
        .from('groups')
        .select('id')
        .eq('line_group_id', lineGroupId)
        .single();

      if (group) {
        // 確保用戶在群組中（如果不在，則加入）
        await supabase
          .from('group_members')
          .upsert({
            group_id: group.id,
            user_id: user.id,
          }, {
            onConflict: 'group_id,user_id',
          });
      }
    }

    // 3. 檢查是否已有當天的記錄（使用 upsert）
    const { data: existingRecord } = await supabase
      .from('daily_records')
      .select('id')
      .eq('user_id', user.id)
      .eq('record_date', date)
      .single();

    let dailyRecordId;
    
    if (existingRecord) {
      // 更新現有記錄
      const { data: updatedRecord, error: updateError } = await supabase
        .from('daily_records')
        .update({
          breakfast: meals.breakfast || null,
          lunch: meals.lunch || null,
          dinner: meals.dinner || null,
          note: note || null,
          water_ml: waterMl || 0,
          water_goal_ml: user.water_goal_ml || 2000,
          poop: poop || false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingRecord.id)
        .select('id')
        .single();

      if (updateError) {
        console.error('更新記錄錯誤:', updateError);
        return res.status(500).json({ error: 'Failed to update record' });
      }

      dailyRecordId = updatedRecord.id;
    } else {
      // 創建新記錄
      const { data: newRecord, error: createError } = await supabase
        .from('daily_records')
        .insert({
          user_id: user.id,
          record_date: date,
          breakfast: meals.breakfast || null,
          lunch: meals.lunch || null,
          dinner: meals.dinner || null,
          note: note || null,
          water_ml: waterMl || 0,
          water_goal_ml: user.water_goal_ml || 2000,
          poop: poop || false,
        })
        .select('id')
        .single();

      if (createError) {
        console.error('創建記錄錯誤:', createError);
        return res.status(500).json({ error: 'Failed to create record' });
      }

      dailyRecordId = newRecord.id;
    }

    // 4. 處理照片（如果有的話）
    if (photoUrls && photoUrls.length > 0) {
      // 先刪除舊的照片（如果有的話）
      await supabase
        .from('photos')
        .delete()
        .eq('daily_record_id', dailyRecordId);

      // 插入新照片
      const photoInserts = photoUrls.map((url, index) => ({
        daily_record_id: dailyRecordId,
        photo_url: url,
        photo_order: index,
      }));

      const { error: photoError } = await supabase
        .from('photos')
        .insert(photoInserts);

      if (photoError) {
        console.error('插入照片錯誤:', photoError);
        // 不阻止記錄創建，只記錄錯誤
      }
    }

    // 5. 處理放縱區記錄（meal_records where is_cheat = true）
    const cheatMeals = [];
    if (cheat.lateNight) cheatMeals.push({ meal_type: '宵夜', content: cheat.lateNight });
    if (cheat.snack) cheatMeals.push({ meal_type: '零食', content: cheat.snack });
    if (cheat.drink) cheatMeals.push({ meal_type: '飲料', content: cheat.drink });
    if (cheat.alcohol) cheatMeals.push({ meal_type: '酒', content: cheat.alcohol });
    if (cheat.other) cheatMeals.push({ meal_type: '其他', content: cheat.other });

    if (cheatMeals.length > 0) {
      // 先刪除舊的放縱區記錄
      await supabase
        .from('meal_records')
        .delete()
        .eq('daily_record_id', dailyRecordId)
        .eq('is_cheat', true);

      // 插入新的放縱區記錄
      const mealInserts = cheatMeals.map(meal => ({
        user_id: user.id,
        daily_record_id: dailyRecordId,
        meal_type: meal.meal_type,
        content: meal.content,
        is_cheat: true,
      }));

      const { error: mealError } = await supabase
        .from('meal_records')
        .insert(mealInserts);

      if (mealError) {
        console.error('插入放縱區記錄錯誤:', mealError);
      }
    }

    // 6. 處理運動記錄（exercise_records）
    if (wellness.exercise && wellness.exercise.did !== undefined) {
      const { error: exerciseError } = await supabase
        .from('exercise_records')
        .upsert({
          user_id: user.id,
          recorded_at: date,
          did_exercise: wellness.exercise.did || false,
          activity: wellness.exercise.activity || null,
          duration_min: wellness.exercise.durationMin || null,
        }, {
          onConflict: 'user_id,recorded_at',
        });

      if (exerciseError) {
        console.error('插入運動記錄錯誤:', exerciseError);
      }
    }

    // 7. 處理睡眠記錄（sleep_records）
    if (wellness.sleepHours !== undefined && wellness.sleepHours > 0) {
      const { error: sleepError } = await supabase
        .from('sleep_records')
        .upsert({
          user_id: user.id,
          recorded_at: date,
          sleep_hours: wellness.sleepHours,
        }, {
          onConflict: 'user_id,recorded_at',
        });

      if (sleepError) {
        console.error('插入睡眠記錄錯誤:', sleepError);
      }
    }

    // 8. 處理體重記錄（daily_weight_records）
    if (body.weightKg !== undefined && body.weightKg !== null) {
      const { error: weightError } = await supabase
        .from('daily_weight_records')
        .upsert({
          user_id: user.id,
          recorded_at: date,
          weight_kg: body.weightKg,
          body_fat_pct: body.bodyFatPct || null,
        }, {
          onConflict: 'user_id,recorded_at',
        });

      if (weightError) {
        console.error('插入體重記錄錯誤:', weightError);
      }
    }

    res.json({
      success: true,
      recordId: dailyRecordId,
    });
  } catch (error) {
    console.error('createRecord 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

