import React from 'react';

const helpIcon = '/icons/help.png';
const backIcon = '/icons/goBack.png';

function HeaderBar({
  view,
  profile,
  onBack,
  // onClose,
  onShowHelp,
  onShowRanking,
  onShowMe,
}) {
  // 標題、副標依照 view 改
  let title = "";
  let subtitle = "";
  let showBack = false;
  let showRankBtn = false;
  let showHelpBtn = false;
  let showAvatarClickable = false;

  if (view === "feed") {
    title = `嗨 ${profile?.displayName ?? "熊友"} 👋`;
    // subtitle = "今日戰況";
    showRankBtn = true;
    showHelpBtn = true;
    showAvatarClickable = true;
  } else if (view === "record") {
    title = "填今天";
    subtitle = "早餐/午餐/晚餐/水/💩";
    showBack = true;
  } else if (view === "ranking") {
    title = "本週排行榜";
    subtitle = "誰最接近自己的目標？";
    showBack = true;
  } else if (view === "me") {
    title = "我的數據";
    subtitle = "這裡只有你自己看得到";
    showBack = true;
  }

  return (
    <header className="header-bar">
      <div className="header-bar__left">
        <div className="header-bar__row">
          {showAvatarClickable ? (
            profile?.pictureUrl ? (
            <img onClick={onShowMe} src={profile?.pictureUrl} alt="avatar" className="header-bar__avatar" />
            ) : (
              <div className="header-bar__avatar" onClick={onShowMe} title="查看我的數據">
                {profile?.displayName
                  ? profile.displayName.slice(0, 1)
                  : "我"}
              </div>
            )
          ) : showBack ? (
            <button className="nav-back-btn" onClick={onBack} style={{ borderWidth: '0px' }}>
              {/* <span>←</span> */}
              <img src={backIcon} alt="back" style={{ width: '25px', height: '25px' }}/>
            </button>
          ) : null}

          <div className="header-bar__greet">{title}</div>
        </div>

        <div className="header-bar__subtitle">{subtitle}</div>
      </div>

      <div className="header-bar__right">
        {view === "feed" && showRankBtn && (
          <button
            className="nav-icon-btn nav-icon-btn--rank"
            onClick={onShowRanking}
            title="排行榜"
          >
            🏆
          </button>
        )}

        {view === "feed" && showHelpBtn && (
          <button
            className="nav-icon-btn nav-icon-btn--help"
            onClick={onShowHelp}
            title="教學"
          >
            ❔
            {/* <img src={helpIcon} alt="help" style={{ width: '20px', height: '20px' }} /> */}
          </button>
        )}

        {/* line 開啟liff自帶Ｘ */}
        {/* <button
          className="nav-close-btn"
          onClick={onClose}
          title="關閉"
        >
          <span>✕</span>
        </button> */}
      </div>
    </header>
  );
}

export default HeaderBar;
