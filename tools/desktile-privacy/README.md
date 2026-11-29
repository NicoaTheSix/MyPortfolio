# DeskTile 隱私權政策發布

來源為 DeskTile 專案快照 `de3d0639b61e09a7115ebeae5d6afb1a92cf74cd` 的兩份已核對政策，更新日期保留 2026-11-29。來源對話 `01a1831b-c048-75a1-9e58-44a490bbb16f` 的原始使用者訊息已核對，instruction `b17c84059a6f2d3e` 授權公開發布。

繁中輸入：`D:/DeskTile/build/msix-review/store/zh-tw/privacy.md`，SHA-256 `6fc5ebe19fa4a454aa2be672bbf47acfab38489217fcdb59492e5dc8024d0ddd`。

英文輸入：`D:/DeskTile/build/msix-review/store/en-us/privacy.md`，SHA-256 `8d2e4eb8400aed02a5cd90c23745a1862c38d0f0f6a197670df92b2dfbb037d6`。

在隔離發布根目錄 `C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/desktile-privacy-release/` 執行 `node tools/desktile-privacy/build.mjs --source-root D:/DeskTile/build/msix-review/store`，先核對來源雜湊，再將原文逐位元保存於本目錄 `sources/zh-tw.md` 與 `sources/en-us.md`。後續可不帶參數，使用已保存原文重建。程式執行前列出絕對輸入／輸出並分三階段顯示進度。

輸出為上述根目錄的 `desktiles/privacy/index.html`、`desktiles/en/privacy/index.html`、`desktiles/privacy/privacy.css` 及 `desktiles/privacy-source-manifest.json`；另在雙語產品頁頁尾加入各自政策入口。網站建置器保留政策入口，預覽伺服器與SEO讀取獨立政策清單。原有App下載清單及版本不變。

HTML只轉換排版與連結，全文、日期、DeskTile名稱及聯絡資訊均保留；以去除Markdown標題符號後的全文與HTML文字核對。政策頁可直接閱讀，不依賴JavaScript、登入或重新導向。來源文件與公開頁皆不包含MSIX、憑證或額外測試資料。

建議Microsoft Store單一欄位使用英文頁 `https://nicoathesix.github.io/MyPortfolio/desktiles/en/privacy/`，頂部提供繁中切換。繁中直接網址為 `https://nicoathesix.github.io/MyPortfolio/desktiles/privacy/`。

執行 `node tools/desktile-privacy/check.mjs` 核對來源SHA-256、政策全文、日期、7個段落標題、語言互連、連結與產品頁入口，確認DeskTile應用程式版本與下載清單未變。加上 `--url http://127.0.0.1:4243/MyPortfolio/` 或 `--url https://nicoathesix.github.io/MyPortfolio/` 可核對7個HTTP資源及實際內容；兩個政策網址皆要求直接200，不依賴重新導向。程式列出絕對輸入／輸出及三階段進度，報告位於隔離工作目錄同層的 `desktile-privacy-evidence/`。
