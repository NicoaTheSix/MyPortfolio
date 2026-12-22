# 四款原創像素小遊戲

輸入絕對目錄：C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\games-pixel-refresh/games/。共用pixel-party.js在執行前列出import.meta.url與頁面URL，輸出到目前頁面的64×40 Canvas，不寫入檔案。

流程：辨認body的data-pixel-game → 以整數矩形繪製接觸影、材質暗面、主體與五官 → 240ms共用節奏每次移動整數1px → 頁面隱藏暫停，pageshow恢復；減少動態時保持靜止。pixel-party.css只套用於四個遊戲頁，不改作品集其他內容。

美術與玩法決策見PIXEL-DECISIONS.md；工具及驗證流程見tools/README.md。原創角色、字型、柔和配色和觸控按鈕保留各遊戲原有設定，無新增外部素材、登入、追蹤或付費。

# 原創遊樂場美術

本批輸入／輸出絕對目錄：C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/game-art-direction/games。輸入四款原有HTML、狀態與Canvas介面；輸出同目錄的arcade-art.js、arcade-skin.css、pixel-party.js及兩款渲染器。無圖片檔生成、無外部素材下載或執行依賴、無個人資料寫入。官方參考與對照只在工作區.preview/game-art-evidence，不公開。

流程：arcade-art.js用整數矩形／多邊形建立原創人物、道具與場景；shade依表面方向計算三段材質明暗；pixel-party.js注入非互動Canvas與櫃台美術，180ms階梯影格，遊戲／系統減少動態或背景時停用裝飾timer；乘法門scene.js依既有唯讀狀態呈現事件場景；行李art.js將相同佔位畫成有材質與輪廓的物件，碰撞與規則不變。arcade-skin.css調整各遊戲資訊層級與按鍵狀態，保留原生文字及可及性名稱。HTML及渲染器模組以art2鍵更新快取。

驗證：各遊戲check.mjs、tools/cozy-check.mjs、suitcase-sit/regression-check.mjs、pixel-movers/screen-check.mjs與hint-check.mjs；另以瀏覽器實際測試320/390及桌機、成功／失敗／重玩、模式與動態開關。node serve.mjs以4274埠預覽，先列絕對目錄、URL與階段進度。發布只含四款、必要共用美術與serve.mjs兩個資源白名單，不更改規則、資料集或正式版本。
