# 行李箱坐得下

獨立原創靜態手機解謎，三關、沒有倒數或評分。無第三方素材、廣告、追蹤或外部執行依賴。所有圖像由同目錄 `art.js` 的 Canvas 線稿及 `case.svg` 繪製。

## 輸入與輸出

工作目錄絕對路徑：`C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies\games\suitcase-sit`。

輸入：`levels.js` 形狀、深度、容器與關卡；`rules.js` 固定判定。輸出：`index.html` 入口、`game.css` 手機排版、`game.js` 操作、`art.js` 圖像、`case.svg` 商標。程式不寫檔，遊戲進度僅保存在此頁記憶體，重新整理會重置。發布入口 `/MyPortfolio/games/suitcase-sit/`。

## 運作流程

1. 載入三關狀態、畫出 6×4 格與真實佔位形狀；各關擺法獨立保存。
2. 拖曳物品，或點清單選取後點格放置，以物品左上角對齊該格。重點已選物品／旋轉鍵可旋轉。旋轉或移動衝突立即回饋並保留原位。
3. 相容物品可以點容器格收進去，或按「收進」；取出／退回保留物品狀態。容器本身未入箱時，內物不算帶齊。
4. 輕闔只檢查帶齊、完好、箱深。問題按鈕可選取對應物品，紅框標示卡住部分。硬壓使根層軟物壓扁、脆物破損，硬物維持不變，容器內受保護。同樣擺法得到同樣結果。
5. 鞋子收襪子；電鍋開啟變矮且鍋蓋分開放，鍋內可收雞蛋與平安符；鵝要有相鄰玩具才縮頭，任何硬壓都會踹開且保留位置。第三關是有通風且可自由頂開的卡通安全箱，不是現實運送活禽指南。
6. 復原保存最近 100 次有效動作的完整前態（含破損、壓縮、鍋蓋）；失敗不重置；成功後可調整、下一關或重玩。減少動態依系統偏好並可手動切換。

## 驗證與本機預覽

從專案根目錄執行 `node games/suitcase-sit/check.mjs`，程式先列絕對輸入／輸出位置，再顯示四階段進度。測三關可重複解、碰撞與旋轉、失敗保留、收納、電鍋及鍋蓋、蛋破損撤銷、鵝踹開重試、重置。傳入完整遊戲 URL 可另核對七個公開檔案逐字內容、JS MIME、中英入口、兩款既有遊戲以及 Motion Lab 404。

從專案根目錄執行 `node serve.mjs`，依終端顯示的絕對輸入目錄與 URL 開啟本機入口。瀏覽器須另測 320×568、390×844 與桌機；規則測試不替代觸控／瀏覽器驗證。公開部署使用既有 GitHub Pages main 根目錄，僅發布核對過的本批檔案。未經使用者驗收不升正式版。


## 2026-12-21 可愛像素與輕鬆玩法

本批工作目錄：C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\games-pixel-refresh/games/suitcase-sit。輸入：同目錄index.html、game.js、rules.js與原有美術；輸出：同路徑程式及瀏覽器記憶體畫面，無個人資料輸出。

預設輕鬆教練：coach.js依當前擺法只回傳下一步，可選擇按一次協助一個動作。保留三關、旋轉、容器、壓縮及鵝。3次防撞保護也包含在復原狀態。art.js以24px離屏原創圖形做整數倍率放大，不載入第三方素材。

執行流程：原入口載入共用pixel-party.css／pixel-party.js → 選擇預設輕鬆或原味挑戰 → 原生按鈕操作 → 失誤可用恢復機制 → 結算／重玩。各程式console先列絕對來源URL與輸出位置，分階段回報載入。規則測試另執行 node games/tools/cozy-check.mjs，搭配各遊戲原check.mjs；實際瀏覽器與HTTP驗證另記，不將模擬回放當成實機測試。

## 2026-12-22 難度切換與復原回歸

本批絕對輸入目錄：C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/suitcase-difficulty-regression/games/suitcase-sit。輸入rules.js與levels.js；輸出同目錄程式及瀏覽器記憶體，不存個人資料。regression-check.mjs先列絕對來源，再分三階段驗證A（輕鬆放置→挑戰→復原）、B（挑戰重置→輕鬆→硬壓）、消耗／耗盡／切換不補充與三關返回模式；僅輸出終端結果。

流程：先在公開入口重現並以node games/suitcase-sit/regression-check.mjs確認失敗 → 核對歷史快照與重置狀態 → 限此遊戲修正 → 重跑回歸與原三關完整解 → 瀏覽器手機及桌機驗證 → 核對Git diff範圍 → 依原授權部署並確認Pages與公開兩流程。復原只恢復行李與當時剩餘保護，不改目前難度；每次新關／重置保留3次供輕鬆使用，挑戰不消耗，切換難度不補充。


## 2026-12-22 原創遊樂場美術

本批絕對工作目錄：C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/game-art-direction/games/suitcase-sit。載入同目錄原狀態與../arcade-art.js、../arcade-skin.css、../pixel-party.js，輸出目前瀏覽器Canvas及HTML畫面，不存檔或傳送資料。共用材質、角色與減少動態流程見../README.md。原玩法、難度與規則保持不變，入口／美術模組採art2快取鍵；檢查程式先列絕對輸入與輸出，再逐階段驗證。手機、結算與公開驗證另記。
