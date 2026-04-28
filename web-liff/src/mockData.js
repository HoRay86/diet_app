// src/mockData.js

export const mockFeedResponse = {
    date: "2025-11-03",
    isFuture: false,
    noRecordUsers: ["小明", "小華"],
    dailyRecords: [],
    // dailyRecords: [
    //   {
    //     recordId: "rec_001",
    //     user: {
    //       userId: "U123",
    //       displayName: "欣恩",
    //       avatarUrl: "https://line.profile/xxx.jpg",
    //       avatarInitial: "欣",
    //       goalTypeCode: "loss",
    //       goalTypeText: "減重派",
    //     },
    //     breakfast: "無糖豆漿＋地瓜",
    //     lunch: "燙青菜＋半碗飯＋雞胸肉+鹽水雞+珍奶無糖去冰+滷肉飯",
    //     dinner: "鹽水雞 去皮",
    //     cheat: {
    //       lateNight: "鹽酥雞 半份",
    //       snack: "巧克力一條",
    //       drink: "珍奶無糖去冰",
    //       alcohol: ""
    //     },
    //     note: "睡5hr 有點累 / 散步30分鐘",
    //     waterMl: 1200,
    //     waterGoalMl: 2000,
    //     poop: true,
    //     photos: [
    //       "https://cdn.example.com/food1.jpg",
    //       "https://cdn.example.com/food2.jpg",
    //       "https://cdn.example.com/food1.jpg",
    //       // "https://cdn.example.com/food2.jpg",
    //       // "https://cdn.example.com/food1.jpg",
    //       // "https://cdn.example.com/food2.jpg"
    //     ],
    //     reactions: [
    //       { type:"👍", count:2 }, // 總數包含我的 👍（1個我的 + 1個其他人的）
    //       { type:"💚", count:2 },
    //       { type:"🤔", count:1 }
    //     ],
    //     myReactionType: "👍", // 我的反應，會顯示在有背景色的按鈕中，總數已包含在 reactions 中
    //     commentsPreviewCount: 4,
    //     comments: [
    //       {
    //         user: { userId: "U999", displayName: "小明" },
    //         content: "看起來很健康！",
    //         createdAt: "2025-11-03T22:45:00+08:00"
    //       },
    //       {
    //         user: { userId: "U777", displayName: "小華" },
    //         content: "我也想吃鹽水雞",
    //         createdAt: "2025-11-03T22:50:00+08:00"
    //       },
    //       {
    //         user: { userId: "U888", displayName: "又玉" },
    //         content: "今天散步多久？",
    //         createdAt: "2025-11-03T23:00:00+08:00"
    //       },
    //       {
    //         user: { userId: "U999", displayName: "小明" },
    //         content: "記得要多喝水！",
    //         createdAt: "2025-11-03T23:10:00+08:00"
    //       }
    //     ],
    //     createdAt: "2025-11-03T22:40:00+08:00"
    //   },
    //   {
    //     recordId: "rec_002",
    //     user: {
    //       userId: "U999",
    //       displayName: "小明",
    //       avatarUrl: "",
    //       avatarInitial: "明",
    //       goalTypeCode: "loss",
    //       goalTypeText: "減重派",
    //     },
    //     breakfast: "麥片＋牛奶",
    //     lunch: "沙拉",
    //     dinner: "水煮雞胸肉",
    //     cheat: null,
    //     note: "",
    //     waterMl: 1500,
    //     waterGoalMl: 2000,
    //     poop: false,
    //     photos: [],
    //     reactions: [],
    //     myReactionType: null,
    //     commentsPreviewCount: 0,
    //     comments: [],
    //     createdAt: "2025-11-03T20:15:00+08:00"
    //   }
    // ]
  };
  
  export const mockRankingResponse = {
    fridayDate: "2025-11-21",
    rankingList: [
      {
        user: { userId:"U1111111111", displayName:"開發測試用戶", goalTypeCode:"loss", goalTypeText:"減重派" },
        weeklyDeltaKg: -0.5
      },
      {
        user: { userId:"U1234567890", displayName:"欣恩", goalTypeCode:"loss", goalTypeText:"減重派" },
        weeklyDeltaKg: -0.5
      },
      {
        user: { userId:"U0987654321", displayName:"又玉", goalTypeCode:"gain", goalTypeText:"增重派" },
        weeklyDeltaKg: +0.4
      }
    ],
    noFridayRecordUsers: [],
  
    progressSeries: [
      {
        user: { userId:"U1234567890", displayName:"欣恩", goalTypeCode:"loss", goalTypeText:"減重派" },
        points: [
          { weekLabel:"W1", date:"2025-10-17", cumulativeKg: 0.0 },
          { weekLabel:"W2", date:"2025-10-24", cumulativeKg: -0.8 },
          { weekLabel:"W3", date:"2025-10-31", cumulativeKg: -1.1 },
          { weekLabel:"W4", date:"2025-11-07", cumulativeKg: -1.0 },
          { weekLabel:"W5", date:"2025-11-14", cumulativeKg: -1.2 },
          { weekLabel:"W6", date:"2025-11-21", cumulativeKg: -1.7 }
        ],
        totalText: "已減 1.7 kg"
      },
      {
        user: { userId:"U0987654321", displayName:"又玉", goalTypeCode:"gain", goalTypeText:"增重派" },
        points: [
          { weekLabel:"W1", date:"2025-10-17", cumulativeKg: 0.0 },
          { weekLabel:"W2", date:"2025-10-24", cumulativeKg: 0.1 },
          { weekLabel:"W3", date:"2025-10-31", cumulativeKg: 0.2 },
          { weekLabel:"W4", date:"2025-11-07", cumulativeKg: 0.3 },
          { weekLabel:"W5", date:"2025-11-14", cumulativeKg: 0.5 },
          { weekLabel:"W6", date:"2025-11-21", cumulativeKg: 0.9 }
        ],
        totalText: "已增 0.9 kg"
      },
      {
        user: { userId:"U1111111111", displayName:"開發測試用戶", goalTypeCode:"loss", goalTypeText:"減重派" },
        points: [
          { weekLabel:"W1", date:"2025-10-17", cumulativeKg: 0.0 },
          { weekLabel:"W2", date:"2025-10-24", cumulativeKg: -0.1 },
          { weekLabel:"W3", date:"2025-10-31", cumulativeKg: -0.3 },
          { weekLabel:"W4", date:"2025-11-07", cumulativeKg: -0.6 },
          { weekLabel:"W5", date:"2025-11-14", cumulativeKg: -1.0 },
          { weekLabel:"W6", date:"2025-11-21", cumulativeKg: -1.5 }
        ],
        totalText: "已減 1.5 kg"
      }
    ],
  
    weeklyDeltasTable: [
      {
        user: { userId:"U1234567890", displayName:"欣恩" },
        totalText: "-1.7 kg",
        deltasByWeek: [
          { weekLabel:"W1", deltaKg: 0.0 },
          { weekLabel:"W2", deltaKg: -0.8 },
          { weekLabel:"W3", deltaKg: -0.3 },
          { weekLabel:"W4", deltaKg: 0.1 },
          { weekLabel:"W5", deltaKg: -0.2 },
          { weekLabel:"W6", deltaKg: -0.5 }
        ]
      },
      {
        user: { userId:"U0987654321", displayName:"又玉" },
        totalText: "+0.9 kg",
        deltasByWeek: [
          { weekLabel:"W1", deltaKg: 0.0 },
          { weekLabel:"W2", deltaKg: 0.1 },
          { weekLabel:"W3", deltaKg: 0.1 },
          { weekLabel:"W4", deltaKg: 0.1 },
          { weekLabel:"W5", deltaKg: 0.2 },
          { weekLabel:"W6", deltaKg: 0.4 }
        ]
      },
      {
        user: { userId:"U1111111111", displayName:"開發測試用戶" },
        totalText: "-1.5 kg",
        deltasByWeek: [
          { weekLabel:"W1", deltaKg: 0.0 },
          { weekLabel:"W2", deltaKg: -0.1 },
          { weekLabel:"W3", deltaKg: -0.2 },
          { weekLabel:"W4", deltaKg: -0.3 },
          { weekLabel:"W5", deltaKg: -0.4 },
          { weekLabel:"W6", deltaKg: -0.5 }
        ]
      }
    ],
  
    goalProgressList: [
      {
        user: { userId:"U1111111111", displayName:"開發測試用戶", goalTypeCode:"loss", goalTypeText:"減重派" },
        progressPct: 30,
        remainText: "距離目標還差 3.5kg",
        fridayDate: "2025-11-21"
      },
      {
        user: { userId:"U1234567890", displayName:"欣恩", goalTypeCode:"loss", goalTypeText:"減重派" },
        progressPct: 10,
        remainText: "距離目標還差 3.8kg",
        fridayDate: "2025-11-21"
      },
      {
        user: { userId:"U0987654321", displayName:"又玉", goalTypeCode:"gain", goalTypeText:"增重派" },
        progressPct: 30,
        remainText: "距離目標還差 2.1kg",
        fridayDate: "2025-11-21"
      }
    ]
  };
  
  export const mockMeResponse = {
    user: {
      userId: "U123",
      displayName: "欣恩",
      profile: {
        birthDate: "1996-04-12",
        heightCm: 160,
        gender: "female",
        activityLevel: "中等",
        waterGoalMl: 2000,
        waterGoalHint: "建議水量：體重（公斤）× 30～50 毫升"
      },
      goalTypeCode: "loss",
      goalTypeText: "減重派",
      goalWeightKg: 55.0,
      initialWeightKg: 60.5,
      currentWeightKg: 58.2,
      lastWeekWeightKg: 58.9,
      lastWeekDate: "2025-10-26",
      weekFloatKg: -0.7,
      monthChangeKg: -1.1,
      trendText: "最近 7 天往下走，很不錯 💪",
      bmr: 1350,
      tdee: 2000,
      shouldRefreshBaseline: false,
      profileIncomplete: false
    },
  
    poopWarning: {
      needWarn: true,
      daysNoPoop: 4,
      dates: ["2025-10-30", "2025-10-31", "2025-11-01", "2025-11-02"],
      message: "你已經 4 天沒有順暢了 😰 "
    },
  
    weightHistory: [
      { date:"2025-10-30", weightKg:58.9, bodyFatPct:25.0 },
      // { date:"2025-10-31", weightKg:58.2, bodyFatPct:24.5 },
      // { date:"2025-10-30", weightKg:58.9, bodyFatPct:25.0 },
      // { date:"2025-10-31", weightKg:58.2, bodyFatPct:24.5 },
      // { date:"2025-10-30", weightKg:58.9, bodyFatPct:25.0 },
      // { date:"2025-10-31", weightKg:58.2, bodyFatPct:24.5 },
      // { date:"2025-10-30", weightKg:58.9, bodyFatPct:25.0 },
      // { date:"2025-10-31", weightKg:58.2, bodyFatPct:24.5 },
      // { date:"2025-10-30", weightKg:58.9, bodyFatPct:25.0 },
      // { date:"2025-10-31", weightKg:58.2, bodyFatPct:24.5 },
      // { date:"2025-11-01", weightKg:58.3, bodyFatPct:24.7 }
    ],
  
    wellnessHistory: [
      {
        date:"2025-10-30",
        waterMl:1200,
        waterGoalMl:2000,
        sleepHours:5.0,
        exercise:{ didExercise:true, activity:"散步", durationMin:30 },
        poop:true
      },
      {
        date:"2025-10-31",
        waterMl:800,
        waterGoalMl:2000,
        sleepHours:4.5,
        exercise:{ didExercise:false },
        poop:false
      }
    ]
  };

