# 下班補件地獄

原創單手手機遊戲，公開路徑 `/MyPortfolio/games/button-bureau/`。15秒內戳「下班」章，每戳中移至另一窗口；每第5次為金章，3分，其餘1分。戳錯不扣分，目標不會因手指接近或自行定時逃跑。結算依績效發出荒謬評語，能立即重玩。

## 輸入輸出與流程

絕對目錄：`C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies\games\button-bureau`。

輸入為同目錄 `index.html`、`game.css`、`bureau.svg`、`game.js`、`rules.js`。手寫HTML/CSS及原創SVG，無建置與素材下載；瀏覽器載入前端模組，在控制台先列出輸入／顯示輸出的完整URL，再顯示0/3至3/3初始化進度。輸出只有記憶體狀態、畫面與選擇開啟的Web Audio合成音效，不寫檔、不儲存成績、不發出資料請求。

程式流程：靜態大按鈕與說明 → 使用者開始 → 用performance.now計算15秒截止時間 → 原生click事件計分並換窗口 → 時間到結算 → 重玩建立全新局。暫停保留剩餘時間，分頁隱藏時自動暫停，回來須按繼續，避免背景扣秒。每局只保留一個計時器，過截止時間的點擊不計分。

音效預設關閉，只在使用者開啟後建立音訊環境；不使用麥克風。系統減少動態與手動按鈕均可停掉裝飾動畫，不影響玩法。六個原生按鈕、色彩以外的文字提示、暫停及重玩不用hover或鍵盤；視窗可直式縮至320px，橫式另有排版。不載入Portfolio的GA、外部字型或其他服務；CSP禁止網路資料連線，無登入、cookie、storage、service worker或遙測。

## 驗證與部署

根目錄執行 `node games/button-bureau/check.mjs`，先列絕對輸入與輸出，再分階段驗證計分、移動、截止、暫停、重玩、靜態入口及無追蹤。加 `--url https://nicoathesix.github.io/MyPortfolio/games/button-bureau/` 後，核對5個公開遊戲檔案HTTP內容、MIME及舊Motion Lab入口仍404。只輸出終端。

`serve.mjs` 明確加入5個公開資源，從 `/MyPortfolio/` 子路徑預覽。實際瀏覽器須走完整開局→遊玩→結算→重玩、暫停／繼續、窄螢幕及減少動態；viewport模擬不冒稱實機。遊戲與Motion Lab下架分成兩次提交／發布；不得恢復已下架內容。正式版號依協作規範仍為v1.39，部署與成果驗收分開。

CSS版面更新時同步更新HTML的樣式查詢版本，避免已開過遊戲的瀏覽器沿用舊快取。本次結算收據使用 receipt2。


## 2026-12-21 可愛像素與輕鬆玩法

本批工作目錄：C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\games-pixel-refresh/games/button-bureau。輸入：同目錄index.html、game.js、rules.js與原有美術；輸出：同路徑程式及瀏覽器記憶體畫面，無個人資料輸出。

預設45秒、12章小目標、一次咖啡加8秒；保留原15秒挑戰。錯按不扣分，計時用performance.now，暫停保留分數。共用原創像素廢務蛙以64×40畫布繪製。

執行流程：原入口載入共用pixel-party.css／pixel-party.js → 選擇預設輕鬆或原味挑戰 → 原生按鈕操作 → 失誤可用恢復機制 → 結算／重玩。各程式console先列絕對來源URL與輸出位置，分階段回報載入。規則測試另執行 node games/tools/cozy-check.mjs，搭配各遊戲原check.mjs；實際瀏覽器與HTTP驗證另記，不將模擬回放當成實機測試。


## 2026-12-22 原創遊樂場美術

本批絕對工作目錄：C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/game-art-direction/games/button-bureau。載入同目錄原狀態與../arcade-art.js、../arcade-skin.css、../pixel-party.js，輸出目前瀏覽器Canvas及HTML畫面，不存檔或傳送資料。共用材質、角色與減少動態流程見../README.md。原玩法、難度與規則保持不變，入口／美術模組採art2快取鍵；檢查程式先列絕對輸入與輸出，再逐階段驗證。手機、結算與公開驗證另記。
