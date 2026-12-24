# 像素搬家隊：五泊位・同畫面接力

公開入口 /MyPortfolio/games/pixel-movers/。16張逐件確認CC0的本地名畫庫，組號不重複抽10題、重試保持同圖同隊列。此版依使用者明確選擇將暫存泊位3改5，待出發仍為3列。泊位增多會改變難度，歷史三泊位極難指標不作本版難度宣稱。

## 絕對輸入與輸出

程式目錄 C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\reference-studies\games\pixel-movers。輸入為同目錄bank.js／sets.js／levels.js、原有圖像與來源登錄；輸出為rules.js五泊位、preview.js純預演、game.js／game.css／index.html手機介面，以及hints.js／hint-worker.js提示。玩家無檔案寫出，無外部API、登入、廣告或追蹤。測試輸出放 C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\pixel-screen-preview-relay-evidence，不部署。

## 運作流程

1. 100svh核心畫面同時排列盤面、5泊位、3列前緣隊伍、預覽／出發和復原等按鈕；後排按鈕可展開完整隊列，關卡／換組、說明／減少動態／原作出處放可關閉對話框。後排仍可完整查看，不隱藏規劃資訊。
2. 點隊伍只選取，不出車。previewDispatch複製當前盤面、輪次、在場隊伍與隊列，呼叫正式dispatch／step，模擬沒有再派新隊時的全部搬運；記錄本隊的像素索引順序、可搬與還需等數量。其他在場隊也輪流搬，所以不只數入口外緣。虛線／數字在盤面標示順序，文字明說非通關保證。移動中重算預演，按出發前以最新狀態判斷。
3. 按出發才改正式狀態並保存一次復原快照。step依slots.length輪替，確實處理第4／5泊位；5位全滿拒絕第6隊。復原／重試都保留5泊位，撤回也還原已搬格與輪次。
4. 每格step前後檢查jobs；原本無可搬格的在場隊伍變成可搬才觸發接力開路文字、泊位標記和接力徽章的一次輕微放大。減少動態保留文字，關掉飛行／跳動。新派遣清上次泊位標記，復原、重試、換關／組清接力計數。
5. 主動提示仍以worker與正式快照找續路，帶預算與過期取消。穩定可解標一隊；只能靠搬運途中接續派遣時回timing警告且無column，不冒充一般安全單步；完全無路為dead，超時未知。提示不代出車；點其標記隊伍仍先預演，再確認出發。
6. 16張200px JPEG、原畫格子、配色、隊列／載量、來源與seed抽選保留。五泊位是唯一規則容量變更；取貨入口、空格連通、固定取格順序、三列與一次復原不變。

## 驗證與預覽

node games/pixel-movers/hint-check.mjs --report <JSON絕對路徑> 或check.mjs皆先列絕對輸入輸出，再逐階段驗五位輪替／容量／復原，16題逐提示通關、320次預演與實際格序一致、真正接力事件、dead／unknown、歷史三泊位時序警告，圖庫不變與10000種子。完整回放和測試例只留本機報告，不在遊戲顯示解法。

check.mjs另可傳公開遊戲URL，核對所有核心模組、16 JPEG內容及MIME、中英入口、其他3款200與Motion Lab404。serve.mjs預覽白名單加入preview.js。另須以實際瀏覽器測320×568、390×844、桌機，同畫面幾何、預演／出發、第五位、接力、復原／重試、對話框、提示與結算；手機viewport不是實機。正式版本使用者驗收前維持v1.39。

## 2026-12-21 可愛像素與輕鬆玩法

本批工作目錄：C:\Users\nick5\Documents\ChatGPT\Portfolio 網站設置\.preview\games-pixel-refresh/games/pixel-movers。輸入：同目錄index.html、game.js、rules.js與原有美術；輸出：同路徑程式及瀏覽器記憶體畫面，無個人資料輸出。

預設輕鬆模式：搬運每180ms一步，10次連續復原。原味模式維持100ms和1次復原。關卡視窗可切換模式並重開當組十關。五泊位、三列、16張既有題庫及種子不變。提示與預演使用獨立history，不能耗掉玩家復原；提示只給下一列，仍先預演再確認出發。

執行流程：原入口載入共用pixel-party.css／pixel-party.js → 選擇預設輕鬆或原味挑戰 → 原生按鈕操作 → 失誤可用恢復機制 → 結算／重玩。各程式console先列絕對來源URL與輸出位置，分階段回報載入。規則測試另執行 node games/tools/cozy-check.mjs，搭配各遊戲原check.mjs；實際瀏覽器與HTTP驗證另記，不將模擬回放當成實機測試。


## 2026-12-22 原創遊樂場美術

本批絕對工作目錄：C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/game-art-direction/games/pixel-movers。載入同目錄原狀態與../arcade-art.js、../arcade-skin.css、../pixel-party.js，輸出目前瀏覽器Canvas及HTML畫面，不存檔或傳送資料。共用材質、角色與減少動態流程見../README.md。原玩法、難度與規則保持不變，入口／美術模組採art2快取鍵；檢查程式先列絕對輸入與輸出，再逐階段驗證。手機、結算與公開驗證另記。


## 本批流暢動畫

4290本機版以render.js保留格子／泊位DOM節點，只更新變動的文字與狀態；搬運使用約420ms的弧線動畫。100/180ms原玩法取貨間隔不改。復原／重試取消飛行，空泊位回復文字；減少動態停止裝飾。motion-check以專案現有linkedom檢查真實DOM節點持續與空泊位復原。流程與絕對輸入輸出見../MOTION-README.md。
