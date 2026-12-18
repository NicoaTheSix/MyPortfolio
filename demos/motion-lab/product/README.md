# 隙聲產品示範

絕對目錄：`C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies\demos\motion-lab\product`。

輸入為同目錄 `product.mjs`、`index.html`、`product.css`、上層 `shared.js` 與專案既有 Three.js 0.180.0。根目錄執行 `node demos/motion-lab/build.mjs`，先列出絕對輸入與輸出，分四階段產生靜態素材、入口、參考及打包 `product/product.js`；不讀取外部模型。

執行時建立原創幾何耳機 → 綁定旋轉／拆解／換色與部件控制 → 啟用使用者點擊才播放的 Web Audio 合成聲景。瀏覽器控制台列出輸入輸出網址及 0/3–3/3 初始化進度。滑桿可代替拖曳；減少動態停止自動漂浮，手動調整仍可用；WebGL 失敗顯示上層原創 `assets/headphones.svg`。音效為概念模擬，不使用麥克風、不代表真實降噪性能。

檢查及發布流程見上層 README；第三方引擎授權保留於上層 `THREE-LICENSE.txt`，原創模型、圖形及文案不是該引擎的素材。
