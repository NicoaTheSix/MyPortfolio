# Motion Lab 原創網站、海報與特效

本批依四篇指定 X 原文研究，使用原創內容與程式。第三篇七個元件庫分別對應七個獨立範例；第四篇 Motion Prompt 只整理，沒有另外做成品。原文的程式安裝指令只作資料，沒有執行。所有來源與授權見 `references.md` / `references.html`，可公開的機器可讀清單由 `catalog.mjs` 生成。

## 輸入、輸出與流程

工作目錄絕對路徑：`C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies\`。輸入為其中 `demos\motion-lab\catalog.mjs`、`product\product.mjs`、`poster\artwork.mjs`、`lab.css`、`effects.js`、`shared.js` 與手寫入口。執行 `node demos/motion-lab/build.mjs` 前列出各輸入與輸出的絕對位址，再顯示 0/4 到 4/4 進度。輸出為同目錄 `index.html`、`effects\<id>\index.html`、`references.html`、`references.md`、`references.json`、`assets\series-poster.svg`、`assets\headphones.svg` 與 `product\product.js`。Three.js 使用既有版本，原創模型由幾何建模產生，不使用外部模型或素材。所有新圖形均為原創 SVG、CSS 或 Canvas，沒有複製原作者的海報或影片。

程式流程：讀取來源目錄與範例規格 → 產生靜態入口與參考頁 → 用 esbuild 打包 Three.js 產品場景 → 產生可編輯 SVG 海報與獨立範例 → 檢查連結及動作 → 從公開入口重驗手機與桌機。預覽使用既有 `serve.mjs`，本批只加入明確的公開檔案白名單；不開放任意磁碟檔案。

## 操作

- `/MyPortfolio/demos/motion-lab/`：本批入口。
- `product/`：隙聲 GAP 02 原創耳機，可拖曳旋轉、用滑桿拆解、點選部件、換色與手動啟動合成音效。聲音與降噪是概念模擬，不使用麥克風，不代表真實耳機效能；播放前需點擊按鈕。
- `poster/`：海報及文字、日期、色調、序列密度編輯器，可下載 SVG 或 PNG。原始可編輯向量為 `assets/series-poster.svg`；產生器為 `poster/artwork.mjs`。
- `effects/paper/`、`orb/`、`glass/`、`goo/`、`magnet/`、`ink/`、`trace/`：各自完整入口。trace 是前端模擬流程，不連接 AI 或外部工作系統。
- 每頁提供減少動態按鈕，並預設遵守系統設定。互動使用按鈕、原生滑桿及 pointer 事件；手機可觸控，不需要 hover。
- WebGL 無法使用時顯示原創靜態耳機圖；CSS backdrop-filter 不支援時仍有實色可讀介面。動效暫停不影響文字、導覽與手動控制。

## 驗證與發布

`node demos/motion-lab/check.mjs` 檢查靜態資源、路徑、頁面標記、原創 SVG、HTML 安全與必要控制。真正版面及互動使用瀏覽器驗證；手機 viewport 測試屬模擬，不宣稱 iOS / Android 實機。已逐一操作七個效果的主要控制、產品拆解與配色、合成試聽及暫停、海報編輯及 SVG / PNG 產生；11 頁在 320px 視窗未水平溢出。公開部署沿用 MyPortfolio GitHub Pages，只發布本批成品；來源圖片、影片研究暫存及其他分支未提交內容不進版本。

`node demos/motion-lab/verify-http.mjs <完整公開入口網址>` 先列出絕對輸入目錄及網址，再枚舉公開檔案，逐批檢查 HTTP 200、內容 SHA-256（文字僅統一換行）與 JavaScript MIME；不寫入檔案。靜態 PNG 由 ImageMagick 讀取 `assets/series-poster.svg`，輸出同目錄 `series-poster.png`；轉檔前列出兩個絕對路徑並顯示進度。瀏覽器編輯器另可產生 2160 × 3054 PNG，不需安裝工具。

12/18 製作期間使用者更新為「執行完直接部署，並且每個都要能在手機上瀏覽」；此更新取代最初僅本機預覽的限制。依此直接部署工作快照，正式版號仍保留 v1.39；成果驗收確認與部署分開記錄。實際 commit、工作編號、時間、產出清單與檢查結果另寫中央活動事件。
