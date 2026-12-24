# Resource Atlas / 資源檔案庫

同目錄index.html、atlas.css、atlas.js、dom.js與model.js構成無框架靜態百科；data.json由tools/resource-atlas/build.mjs驗證後產生。輸入為同目錄公開資料；輸出為公開頁面及瀏覽器UI，不寫進度到遠端。建置程式執行前列出絕對輸入輸出位址，實際本機位址只記於不發布的驗收資料。

流程：載入公開data.json → 建立記憶體搜尋索引與分面 → 每頁最多24筆DOM → 選擇條目顯示完整欄位與相關資源 → 返回保留URL查詢、分類、頁碼、捲動與焦點。所有資料文字以textContent呈現，URL由safeURL再次檢查；只開HTTP/S外連，無iframe、遠端圖像、影音、任意HTML或資料內腳本。原資料安裝標記只作紀錄狀態，不列出本機配置。分面含類別、類型、標籤、來源網域、可取得性、授權線索、Skill安裝紀錄。未知／待核對明示。

影片僅以文字時間軸、原貼文、數值方法與原資料限制展示。多附件資料時間由各附件零秒開始，不拼成單一時間線；數值幀數不代表逐幀人工語意判讀。每筆checked_at是提供資料的查核日期，不代表網站此刻可用；有摘要不代表完整深讀或實測。

驗證與發布流程見 ../tools/resource-atlas/README.md；證據放在工作樹同層的resource-atlas-evidence，不發布至網站。正式版本維持v1.40，本次發布授權不等同先前批次驗收。
