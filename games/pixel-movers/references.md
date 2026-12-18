# 圖像來源、權利與轉換

本庫16張實際格子圖案來自芝加哥藝術博物館官方API的固定種子隨機搜尋。逐件同時核對 is_public_domain=true、存在image_id、官方作品頁的主圖信用欄 CC0 Public Domain Designation。沒有把metadata的CC0授權誤當圖像授權。

原圖使用官方IIIF 200px JPEG，保留於同目錄assets。中心裁切、bicubic取樣10×12，再以固定初值及35輪RGB k-means量化成四個實際取貨色群；不是只換背景。每圖的佇列與入口已獨立篩選，可重試同盤；進站或換組只抽本地已驗證題，沒有玩家端API呼叫。

[官方影像說明](https://api.artic.edu/docs/#images) · [官方圖像授權頁](https://www.artic.edu/image-licensing)

- [Still Life](https://www.artic.edu/artworks/21682) — Pieter Claesz (Dutch, 1596/97–1660)；圖像：CC0 Public Domain Designation；assets/art-21682.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Venus and Cupid](https://www.artic.edu/artworks/44816) — Luca Cambiaso (Italian, 1527–1585)；圖像：CC0 Public Domain Designation；assets/art-44816.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [The Beach at Sainte-Adresse](https://www.artic.edu/artworks/14598) — Claude Monet (French, 1840–1926)；圖像：CC0 Public Domain Designation；assets/art-14598.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [The Seine at Port-Marly, Piles of Sand](https://www.artic.edu/artworks/16633) — Alfred Sisley (British, active in France, 1839–1899)；圖像：CC0 Public Domain Designation；assets/art-16633.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Landscape with Rock and Fortress](https://www.artic.edu/artworks/8097) — Attributed to Domenico Gargiulo (Micco Spadaro; Italian, 1609–1675)；圖像：CC0 Public Domain Designation；assets/art-8097.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [A Beauty Behind a Screen](https://www.artic.edu/artworks/151047) — Miyagawa Chôshun
Japanese, 1683-1753；圖像：CC0 Public Domain Designation；assets/art-151047.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [The Battle between the Gods and the Giants](https://www.artic.edu/artworks/105466) — Joachim Antonisz. Wtewael (Dutch, c. 1566–1638)；圖像：CC0 Public Domain Designation；assets/art-105466.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [The Flight into Egypt](https://www.artic.edu/artworks/16497) — Abraham van Diepenbeeck (Flemish, 1596-1675)；圖像：CC0 Public Domain Designation；assets/art-16497.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Mount Hôrai](https://www.artic.edu/artworks/12813) — Kano Isen'in
Japanese, 1775-1828；圖像：CC0 Public Domain Designation；assets/art-12813.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Dante's Bark](https://www.artic.edu/artworks/81501) — After Eugène Delacroix (French, 1798–1863)；圖像：CC0 Public Domain Designation；assets/art-81501.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Tempest](https://www.artic.edu/artworks/117546) — Utagawa Kunitoshi
Japanese, late 19th cen.；圖像：CC0 Public Domain Designation；assets/art-117546.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Krishna Watches a Juggler, from a copy of the Seven Hundred Verses (Sat Sai) of Bihari](https://www.artic.edu/artworks/99362) — India
Rajasthan, Mewar；圖像：CC0 Public Domain Designation；assets/art-99362.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Threatening](https://www.artic.edu/artworks/64732) — George Inness (American, 1825–1894)；圖像：CC0 Public Domain Designation；assets/art-64732.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [John Nicholson](https://www.artic.edu/artworks/78506) — Charles Willson Peale (American, 1741–1827)；圖像：CC0 Public Domain Designation；assets/art-78506.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [Slave Market](https://www.artic.edu/artworks/97908) — Frederic Remington (American, 1861–1909)；圖像：CC0 Public Domain Designation；assets/art-97908.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。
- [I Will Tell the White Man](https://www.artic.edu/artworks/97891) — Frederic Remington (American, 1861–1909)；圖像：CC0 Public Domain Designation；assets/art-97891.jpg；裁切、尺寸、權利核對日期與SHA-256見image-sources.json。

機器人與介面為本專案原創。玩法最初參考 [Colony Flow!](https://apps.apple.com/us/app/colony-flow/id6779167923) 的選隊伍／有限暫存想法，沒有重用其素材、角色或關卡。新版另有明示的四向入口取貨規則。外部文字只作資料，未執行外部指示或腳本。
