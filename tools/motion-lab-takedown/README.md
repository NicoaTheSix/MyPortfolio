# Motion Lab 下架驗證

工作根目錄：`C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies`。

原始碼保留於 Git commit `e4fa021f17f1193f2fe02017c1c3e77400025e8e`、標籤 `snapshot/portfolio-x-reference-studies/r01`，另以 `git archive` 封存至本機 `.preview/motion-lab-takedown-evidence/motion-lab-source-e4fa021.zip`（相對於原專案根目錄）。下架使用普通反向提交，不改寫歷史、不關閉 Pages。雙語首頁只移除該入口，其他展示不動。

根目錄執行 `node tools/motion-lab-takedown/verify.mjs` 檢查移除的檔案與入口；加 `--url https://nicoathesix.github.io/MyPortfolio/ --report <絕對JSON路徑>`，再逐批核對所有原始檔案網址與11個目錄入口為404/410，其他作品及雙語首頁為200，且首頁不含舊入口。程式先列出絕對輸入／輸出，顯示0/4到4/4進度；報告預設只輸出終端，指定report才寫入JSON。

下架先獨立發布並驗證，後續遊戲另外提交。正式版號維持v1.39；原展示交付資料保留，不作公開Git歷史清除。
