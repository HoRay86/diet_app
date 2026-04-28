import fetch from "node-fetch";

/** 假數據 start *************************************************************/
const FAKE_RANKING_DATA = [
    { name: "郁靜", change: -0.5, goal: "減重" },
    { name: "又玉", change: +0.4, goal: "增重", currentWeight: 38.75 }, // 假設增重成功
    { name: "百言", change: -0.3, goal: "減重" },
    { name: "羽莛", change: -0.3, goal: "減重" },
    { name: "何芮", change: +0.3, goal: "減重" },
    { name: "雅靜", change: +0.1, goal: "減重" },
  ];
  
  const WEEK_NUMBER = 8;
  const NO_RECORD_USERS = ["小明", "小華"]; // 假設這些人尚未紀錄本週體重

 /*** 假數據 end *************************************************************/

/**
 * 對 LINE 回覆訊息
 */
async function replyMessage(replyToken, messages) {
  const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  
  if (!channelAccessToken) {
    console.error("❌ LINE_CHANNEL_ACCESS_TOKEN not found in environment variables");
    return;
  }

  try {
    const response = await fetch("https://api.line.me/v2/bot/message/reply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${channelAccessToken}`
      },
      body: JSON.stringify({
        replyToken,
        messages
      })
    });
    
    if (!response.ok) {
      console.error("LINE API error:", response.status, await response.text());
    }
  } catch (error) {
    console.error("Error sending reply to LINE:", error);
  }
}

/**
 * 產生熊控仔的主選單 Flex Message
 * @param {string} liffUrl - LIFF 頁面的 URL
 * @returns {object} Flex Message 結構
 */
function getMenuFlexMessage(liffUrl) {
    return {
      type: "flex",
      altText: "熊控仔 主選單",
      contents: {
        type: "bubble",
        size: "giga", // 確保訊息夠大，容納多個按鈕
        header: {
          type: "box",
          layout: "vertical",
          contents: [
            {
              type: "text",
              text: "🐻 熊仔 飲控小幫手",
              weight: "bold",
              size: "xl",
              color: "#6D4C41" // 熊的顏色
            },
            {
              type: "text",
              text: "你的飲控，由我掌控！💪",
              size: "sm",
              color: "#757575",
              margin: "md"
            }
          ],
          paddingBottom: "none"
        },
        body: {
          type: "box",
          layout: "vertical",
          contents: [
            // --- 功能區塊 ---
            {
              type: "box",
              layout: "horizontal",
              margin: "lg",
              spacing: "md",
              contents: [
                // 1. 群組戰況 (看紀錄) - 打開 LIFF feed 頁面
                createMenuButton("📊 群組戰況", "看紀錄", liffUrl + "?view=feed", "#4CAF50"), 
                // 2. 個人數據 (我的數據) - 打開 LIFF me 頁面
                createMenuButton("📈 個人數據", "我的數據", liffUrl + "?view=me", "#2196F3"),
                // 3. 快速紀錄 (紀錄) - 打開 LIFF record 頁面
                createMenuButton("📝 快速紀錄", "紀錄", liffUrl + "?view=record", "#FF9800"),
              ]
            },
            {
              type: "box",
              layout: "horizontal",
              margin: "md",
              spacing: "md",
              contents: [
                // 4. 體重排名 (減重排名) - 傳送文字指令
                createMenuButton("🏆 體重排名", "減重排名", null, "#F44336", false),
                // 5. 入門教學 (教學) - 傳送文字指令
                createMenuButton("📖 入門教學", "教學", null, "#9C27B0", false),
                // 6. 重設目標 - 打開 LIFF me 頁面（用於設定目標）
                createMenuButton("🔄 重設目標", "重設目標", liffUrl + "?view=me", "#FFEB3B", true),
              ]
            }
          ]
        },
        footer: {
            type: "box",
            layout: "vertical",
            contents: [
                {
                    type: "separator",
                    margin: "md"
                },
                {
                    type: "text",
                    text: "點擊按鈕或在聊天室輸入指令即可操作！",
                    size: "xs",
                    color: "#BDBDBD",
                    align: "center",
                    margin: "md"
                }
            ]
        }
      }
    };
  }
  
/**
 * 輔助函式：創建單個菜單按鈕的 Box 結構
 * @param {string} title - 按鈕標題
 * @param {string} command - 點擊後發送的文字指令 (用於排名的功能)
 * @param {string | null} liffUrl - LIFF 網址，如果為 null 則使用 postback/message action
 * @param {string} color - 按鈕顏色
 * @param {boolean} isLiff - 是否為 LIFF 連結
 * @returns {object} Box 結構
 */
function createMenuButton(title, command, liffUrl, color, isLiff = true) {
    const actionType = isLiff ? "uri" : "message";
    const actionValue = isLiff ? liffUrl : command;

    return {
        type: "box",
        layout: "vertical",
        flex: 1,
        contents: [
            {
                type: "button",
                action: isLiff ? {
                    type: "uri",
                    label: title,
                    uri: liffUrl
                } : {
                    type: "message",
                    label: title,
                    text: command
                },
                style: "primary",
                color: color,
                height: "sm"
            },
            {
                type: "text",
                text: title.split(" ")[1], // 提取中文部分作為簡潔說明
                size: "xxs",
                align: "center",
                margin: "xs",
                color: "#616161"
            }
        ]
    };
}

/**
 * 輔助函式：根據數據創建排名列表中的一行
 */
function createRankingRow(index, data) {
    const isWinner = index === 1;
    const isGainer = data.change > 0 && data.goal === "減重"; // 減重派反增
    const isLooser = data.change < 0 && data.goal === "減重"; // 減重派達標
    const isNoChange = data.change === 0; // 沒變化
    
    // 處理變化量顯示：沒變化顯示 +0.0，其他正常顯示
    const changeText = isNoChange ? '+0.0 kg' : `${data.change > 0 ? '+' : ''}${data.change.toFixed(1)} kg`;
    
    // 變化量顏色：沒變化用灰色，減重反增用紅色，達成目標或增重用綠色
    const changeColor = isNoChange ? "#757575" : (isGainer ? "#FF4500" : (isLooser || data.goal === "增重") ? "#4CAF50" : "#757575");

    return {
        type: "box",
        layout: "horizontal",
        contents: [
            // 排名數字
            {
                type: "text",
                text: `${index}.`,
                size: "md",
                color: isWinner ? "#FFD700" : "#000000",
                weight: "bold",
                flex: 0 // 不拉伸，固定寬度
            },
            // 名字
            {
                type: "text",
                text: data.name + (data.currentWeight ? ` (${data.currentWeight.toFixed(2)} kg)` : ''),
                size: "md",
                weight: isWinner ? "bold" : "regular",
                color: "#212121",
                flex: 4
            },
            // 增減數字
            {
                type: "text",
                text: changeText,
                size: "md",
                color: changeColor,
                weight: "bold",
                align: "end",
                flex: 3
            }
        ],
        spacing: "md",
        margin: "sm"
    };
}


/**
 * 產生體重排名 Flex Message
 * @param {Array} rankingData - 排名數據
 * @param {number} weekNum - 週數
 * @param {Array} noRecordUsers - 未紀錄的用戶列表
 * @param {string} liffUrl - LIFF URL
 * @param {string} titleGoal - 標題目標（例如："體重紀錄" 或 "體重排名"）
 */
function getRankingFlexMessage(rankingData, weekNum, noRecordUsers, liffUrl) {
    // 統一混合排序：所有人按照「目標達成度」統一排序，不分組
    // 減重目標：change 越小越好（負值越大越好），分數 = -change（例如 -0.5 → 0.5分）
    // 增重目標：change 越大越好（正值越大越好），分數 = change（例如 +0.4 → 0.4分）
    // 按照分數從高到低排序
    
    const getScore = (item) => {
        if (item.goal === "減重") {
            // 減重：負值越好，所以返回 -change（這樣 -0.5 會變成 0.5，比 -0.3 的 0.3 大）
            return -item.change;
        } else {
            // 增重：正值越好，直接返回 change
            return item.change;
        }
    };
    
    // 統一排序：按照目標達成度分數從高到低
    const sortedData = [...rankingData].sort((a, b) => {
        return getScore(b) - getScore(a); // 從大到小排序（分數越高越好）
    });

    // 生成排名列表內容（統一排序，不分組）
    const rankingContents = sortedData.map((data, index) => {
        return createRankingRow(index + 1, data);
    });

    // 未紀錄點名
    const reminderText = noRecordUsers.length > 0 
        ? `⚠️ 尚未登記：${noRecordUsers.join(", ")}\n記得輸入本週體重喔！`
        : "✅ 全員完成登記！大家辛苦了！";
    
    // 點名後的訊息（用於撻伐/鼓勵）：根據變化量判斷是否進步
    // 生成個人化鼓勵訊息，達標的給予鼓勵，未達標的給予提醒
    const cheerMessages = [];
    sortedData.forEach((data) => {
        let message = "";
        const name = data.name;
        
        // 判斷是否進步
        const isProgressing = (data.goal === "減重" && data.change <= 0) || 
                             (data.goal === "增重" && data.change >= 0);
        
        if (data.change === 0) {
            // 沒變化
            message = `@${name} 本週沒有變化，請繼續努力好嗎？`;
        } 
        if (!isProgressing) {
             // 未達標：減重目標但增加，或增重目標但減少
             if (data.goal === "減重") {
                message = `@${name} 本週增加 ${data.change.toFixed(1)}kg，請繼續努力好嗎？不要放棄！`;
            } else {
                message = `@${name} 本週減少 ${Math.abs(data.change).toFixed(1)}kg，請繼續努力好嗎？記得多吃點！`;
            }
        }
        cheerMessages.push(message);
    });
    
    const cheerOrChastise = cheerMessages.join('\n\n');

    // 返回 Flex Message 和鼓勵訊息
    return {
        flexMessage: {
            type: "flex",
        altText: "週 - 體重紀錄",
        contents: {
            type: "bubble",
            size: "giga",
            header: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "text",
                        text: `🏆 W${weekNum}`,
                        weight: "bold",
                        size: "xl",
                        color: "#6D4C41"
                    },
                    {
                        type: "text",
                        text: `更新時間：${new Date().toLocaleDateString('zh-TW')}`,
                        size: "xs",
                        color: "#BDBDBD",
                        margin: "sm"
                    }
                ]
            },
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    // --- 排名列表 ---
                    ...rankingContents,
                    // --- 分隔線 ---
                    { type: "separator", margin: "lg" },
                    // --- 總結與點名 ---
                    {
                        type: "text",
                        text: reminderText,
                        wrap: true,
                        size: "sm",
                        color: "#9C27B0",
                        margin: "lg"
                    }
                ]
            },
            footer: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "button",
                        action: {
                            type: "uri",
                            label: "📈 查看個人數據趨勢",
                            uri: liffUrl + "?view=me"
                        },
                        style: "primary",
                        color: "#2196F3"
                    }
                ]
            }
        }
        },
        cheerMessage: cheerOrChastise // 帶 mention 的鼓勵訊息，單獨發送
    };
}

/**
 * 處理並解析用戶輸入的紀錄訊息
 * @param {string} userText - 用戶輸入的文字
 * @param {string} userId - 用戶 ID
 * @returns {string | null} 成功回覆訊息或 null
 */
async function processRecordInput(userText, userId) {
    const text = userText.trim();
    const regexMatch = text.match(/^(\S+)\s*[:：]\s*(.+)$/); // 匹配 [關鍵字:內容] 的格式

    if (regexMatch) {
        const key = regexMatch[1].toLowerCase(); // 關鍵字 (例如: 午餐, 水, 體重)
        const value = regexMatch[2].trim();    // 內容 (例如: 泡麵+蛋, 2000, -0.5kg)

        // 1. 處理餐期紀錄 (午餐/早餐/晚餐/點心/宵夜等)
        const mealKeywords = ["早餐", "午餐", "晚餐", "點心", "宵夜", "加餐", "零食", "飲料"];
        if (mealKeywords.some(kw => key.includes(kw) || kw.includes(key))) {
            // TODO: 將紀錄存入資料庫 (DB: meal, key, value, userId)
            // 這裡我們假設存入成功
            return `🍽️ ${key} 紀錄完成：${value}。已等候您上傳圖片！`;
        }

        // 2. 處理飲水紀錄
        if (["水", "飲水", "喝水"].includes(key)) {
            const amountMatch = value.match(/(\d+)/); // 提取數字
            if (amountMatch) {
                const amount = parseInt(amountMatch[1], 10);
                // TODO: 將飲水紀錄存入資料庫 (DB: water, amount, userId)
                return `💧 飲水紀錄完成：${amount} ml。好棒棒！`;
            }
            return "💧 飲水格式錯誤，請輸入如：水:2000";
        }

        // 3. 處理體重紀錄 (雖然您說 LIFF 輸入，但 Bot 快速輸入也是常見需求)
        if (key.includes("體重") || key.includes("體脂")) {
            // TODO: 將體重/體脂紀錄存入資料庫 (DB: weight/fat, value, userId)
            return `⚖️ ${key} 紀錄完成：${value}。數據已更新！`;
        }
        
        // 4. 處理排便紀錄 (是/否)
        if (key.includes("排便") || key.includes("大便")) {
            const status = value.includes("是") || value.includes("有") || value.includes("yes") ? "有" : "無";
            // TODO: 將排便紀錄存入資料庫 (DB: poop, status, userId)
            return `🚽 排便紀錄完成：${status}。保持順暢！`;
        }

        // 5. 處理自由選填欄位 (例如: 運動/睡眠)
        const optionalKeywords = ["運動", "睡眠", "心情"];
        if (optionalKeywords.some(kw => key.includes(kw) || kw.includes(key))) {
            // TODO: 將自由紀錄存入資料庫 (DB: optional, key, value, userId)
            return `✅ ${key} 紀錄完成：${value}。系統已收錄！`;
        }
    }
    
    return null; // 不是紀錄格式，交由後續邏輯處理
}

/**
 * 我們處理每一則 LINE event
 * - event.type === "message" && text → 做最小回覆
 * 之後你可以在這裡接 "午餐 650" 寫進DB
 */
export async function handleEvent(event) {
  console.log("處理事件:", event.type, event.message?.type, event.message?.text);
  
  if (event.type === "message" && event.message?.type === "text") {
    const userText = event.message.text.trim();
    console.log("用戶輸入:", userText);

    if (userText === "熊仔" || userText === "熊控仔" || userText === "熊寶寶") {
        console.log("觸發熊仔關鍵字");
        const liffId = process.env.LIFF_ID;
        const liffUrl = `https://liff.line.me/${liffId}`;
        
        // 使用新的 Flex Message 主選單
        await replyMessage(event.replyToken, [
          getMenuFlexMessage(liffUrl)
        ]);
        return;
    }

    // --- 處理排名指令 ---
    if (userText === "體重紀錄" || userText === "體重記錄" || userText === "減重排名") {
        const liffId = process.env.LIFF_ID;
        const liffUrl = `https://liff.line.me/${liffId}`;
        
        // 這裡使用假數據，實際應用中應從資料庫獲取
        const rankingResult = getRankingFlexMessage(
            FAKE_RANKING_DATA,
            WEEK_NUMBER,
            NO_RECORD_USERS,
            liffUrl,
        );

        // 發送兩條訊息：Flex Message 和帶 mention 的鼓勵訊息
        await replyMessage(event.replyToken, [
            rankingResult.flexMessage,
            {
                type: "text",
                text: rankingResult.cheerMessage
            }
        ]);
        return;
    }

    // --- 處理體重紀錄輸入 (例如：-0.3公斤) ---
    // 這個邏輯需要精確設計，但可以先做一個簡單的回覆
    if (/^[\+\-]?\d+(\.\d+)?(公斤|kg|k)$/i.test(userText)) {
        // 假設用戶輸入 "-0.5kg" 或 "+0.2公斤"
        await replyMessage(event.replyToken, [
            { type: "text", text: `收到！本週體重變化已記錄：${userText}。🎉` }
        ]);
        return;
    }
    
    if (userText === "教學") {
        // TODO: 回覆入門教學 Flex Message 或文字
        await replyMessage(event.replyToken, [
            { type: "text", text: "歡迎閱讀熊控仔懶人包！\n輸入格式：[餐期:食物]，例如：午餐:牛肉麵+燙青菜" } 
        ]);
        return;
    }

    if (event.type === "message") {
        const userId = event.source.userId; // 獲取用戶 ID

        // A. 處理文字訊息
        if (event.message?.type === "text") {
            const userText = event.message.text.trim();

            // 處理快速紀錄輸入
            const recordReply = await processRecordInput(userText, userId);
            if (recordReply) {
                await replyMessage(event.replyToken, [{ type: "text", text: recordReply }]);
                return;
            }
            
            // 預設：回一個教學
            await replyMessage(event.replyToken, [
              {
                type: "text",
                text: `嗨我是熊仔 🐻！\n請輸入如「午餐:泡麵+蛋」或「水:2000」來快速紀錄。\n輸入「熊控仔」開啟主選單！`
              }
            ]);
            return;
        }

        // B. 處理圖片訊息 (關鍵：與文字紀錄綁定)
        if (event.message?.type === "image") {
            // 圖片上傳後，我們需要引導使用者輸入餐期標註
            // 1. 儲存/暫存圖片 URL (需要 Messaging API 的 Get Content 才能拿到圖片檔案)
            // 2. 回覆引導訊息
            await replyMessage(event.replyToken, [
                {
                    type: "text",
                    text: "📷 圖片已收到！請問這是哪一餐呢？\n請輸入如：[午餐:我的食物] 來完成紀錄，圖片就會自動綁定喔！"
                }
            ]);
            // TODO: 這裡需要設計一個圖片暫存機制，將此圖片 ID 綁定到該用戶的下一個文字紀錄。
            return;
        }
    }
      

    // 預設：回一個教學
    await replyMessage(event.replyToken, [
      {
        type: "text",
        text: `嗨我是Diet Bot 🌿\n輸入像「午餐 650」我就會記一筆熱量。\n之後你也可以打「開介面」我會給你圖形化介面。`
      }
    ]);
    return;
  }

  // 如果是 join 事件（Bot 被加入群組）
  if (event.type === "join") {
    try {
      const groupId = event.source.groupId;
      const groupName = event.source.groupName || '未命名群組';
      
      console.log(`✅ Bot 加入群組: ${groupId} (${groupName})`);
      
      // 記錄群組到資料庫（如果需要的話）
      // TODO: 實現 ensureGroupExists 函數
      // await ensureGroupExists(groupId, groupName);
      
      // 發送歡迎訊息
      await replyMessage(event.replyToken, [
        { 
          type: "text", 
          text: `大家好！我是熊控仔飲控小幫手 🐻\n\n輸入「熊仔」可以開啟主選單，開始記錄你的飲食和體重吧！` 
        }
      ]);
    } catch (err) {
      console.error("處理 join 事件錯誤:", err);
      // 即使出錯也不 throw，避免影響 webhook 回應
    }
    return;
  }
  
  // 如果是 leave 事件（Bot 被移除群組）
  if (event.type === "leave") {
    const groupId = event.source.groupId;
    console.log(`⚠️ Bot 離開群組: ${groupId}`);
    // leave 事件沒有 replyToken，不能回覆
    // 可以在這裡記錄離開時間或清理資料
    return;
  }

  // 其他 event 先忽略
  return;
}