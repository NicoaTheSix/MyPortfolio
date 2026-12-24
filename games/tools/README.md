# 四款遊戲像素改版工具

工作目錄絕對路徑：C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/games-pixel-refresh/。來源基準：1b9b513dce812e3657c384e2f18be223e7561ab1。

`node games/tools/prepare-pixel-refresh.mjs` 先列出輸入／輸出絕對路徑，四階段補上各款模式與恢復操作、共用原創像素角色及快取版本。只操作games與serve.mjs必要預覽白名單。以精確來源斷言避免套到未知版本；可重跑已完成的同一批修改。

原規則保留預設API挑戰模式以維持既有回放；實際頁面選單預設cozy輕鬆玩法。新測試需驗證真實頁面預設選項及cozy規則，不能僅跑原挑戰測試。

本批以DOM與Canvas2D技法改善原有遊戲，不導入新引擎或外部素材；美術決策見games/PIXEL-DECISIONS.md。沒有登入、追蹤、付費或成績上傳。


新增cozy-check.mjs：列出絕對輸入及可選輸出JSON路徑，五階段依序測補件加時／結算、乘法門重試、行李三關教練與防撞、16張搬家圖與連續復原、實際HTML預設模式。用法：node games/tools/cozy-check.mjs [報告絕對路徑]。報告只放本機.preview/games-pixel-evidence，不發布驗收截圖或紀錄。

resource-check.mjs [網站基底URL] [輸出JSON絕對路徑]：三階段核對35個遊戲／共用字型資源HTTP、MIME與內容，中英文首頁四入口及Motion Lab仍404；不把未公開的測試fixture列為資源。首頁文案只在四個demo遊戲article內更新，替換前後比對移除這四區後的HTML完全相等，保留其他內容。

## 美術整合覆核

從專案根目錄執行node games/tools/art-check.mjs，可傳入完整MyPortfolio根網址與--report的絕對JSON路徑。程式先列絕對來源與輸出，再驗入口、原規則／圖庫未變、模組依賴、65KB預算及無外連；選用HTTP時逐一核對內容與MIME並記錄單次請求毫秒數。這是HTTP樣本，不代表實體手機整頁載入速度。實際操作與截圖另記在本機.preview/game-art-evidence。


## 流暢動畫檢查

從game-smooth-motion根目錄執行node games/tools/motion-check.mjs [報告絕對路徑]。先列出絕對輸入與輸出，再逐階段驗證60/120Hz排程、長幀限制、連續位置補間、單次／可取消自動換題、非整數時間的Canvas座標、真實DOM保留及空泊位復原、五個入口與原規則雜湊。DOM測試使用專案既有linkedom開發依賴（一般node_modules或此工作區根目錄的node_modules），不將依賴加入公開網站。
