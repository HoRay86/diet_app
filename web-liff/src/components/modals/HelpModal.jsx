function HelpModal({ onClose }) {
    return (
      <div className="help-overlay">
        <div className="help-card">
          <div className="help-card__title">
            使用說明 🐻
          </div>
  
          <div className="help-card__section">
            <b>怎麼紀錄？</b><br/>
            按右下角的 + ，填早餐 / 午餐 / 晚餐 / 水 / 排便 / 心情。
            <br/>
            晚上一次補填也可以。
          </div>
  
          <div className="help-card__section">
            <b>體重怎麼填？</b><br/>
            一週填一次就夠，建議週五早上剛起床那筆。
            只有你自己和系統會看到實際公斤數。
          </div>
  
          <div className="help-card__section">
            <b>排行榜怎麼算？</b><br/>
            減重派：越減越前面。<br/>
            增重派：越增越前面。<br/>
            我們比的是「離目標更近」，不是誰最瘦。
          </div>
  
          <div className="help-card__section">
            <b>會公開什麼？</b><br/>
            群組只會看到你今天吃了什麼、水多少、💩 狀況。
            排行榜只會看到「+0.4kg / -1.2kg」這種變化量，
            不會公布你的真實體重。
          </div>
  
          <button
            className="help-close-btn"
            onClick={onClose}
          >
            關閉
          </button>
        </div>
      </div>
    );
  }
  
  export default HelpModal;
  