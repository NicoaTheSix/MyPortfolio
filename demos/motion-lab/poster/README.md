# 海報產生器與編輯器

絕對目錄：`C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies\demos\motion-lab\poster`。

`artwork.mjs` 的輸入為標題、副標、日期、色調與密度；由純函式產生安全轉義的 SVG，長文字縮小字級。`editor.js` 讀取同目錄 `index.html` 的表單與 `artwork.mjs`，輸出為頁面預覽及訪客下載的 `echoes-in-series.svg`、`echoes-in-series-2160.png`；下載位置由訪客瀏覽器決定，網站無法取得訪客磁碟絕對路徑。瀏覽器控制台列出輸入及顯示輸出網址與初始化進度，匯出狀態顯示於頁面。

根目錄執行 `node demos/motion-lab/build.mjs` 先列出絕對輸入／輸出及進度，再將原版向量寫至上層 `assets/series-poster.svg`。靜態 PNG 轉換流程及 HTTP 檢查見上層 README。SVG 可在向量編輯器逐層修改，沒有外連圖片、字型或腳本。
