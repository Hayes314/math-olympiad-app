# 香港奧數練習 App

小一至中三（香港）奧數學習與溫習網頁。純前端，免安裝。

## 功能

- 121 個課題，分 9 個年級、5 大板塊（邏輯、代數、數論、幾何、組合）
- 每課題：詳盡教材（3–5 段，平均 500 字）、互動遊戲、練習（預設 8 題）
- 每個課題有 2–3 個出題模板＋固定題輪換；342 個模板平均 **3.46 個隨機參數**，數字、人物、物品都會變
- 同一次練習自動去重（8 題保證不重複）
- 圖表手勢：雙指縮放、雙指旋轉（立體圖）、拖動平移；只作用於圖表，不影響頁面捲動
- 15 種互動遊戲，每個都有任務、分數、連擊、音效與星星結算：天平、數列、數圖形、格點路徑、方塊堆疊、分數條、三角形、函數圖、質數篩、骰子、圓與扇形、面積、數線、文氏圖、快問快答
- 隨機出題：數值與題型每次不同，同 seed 可重現
- 兩種作答：直接輸入或選擇題（約 4 成選擇題）
- 數學鍵盤：`∠ △ □ √ ° π` 等符號一按即入
- 即時批改＋逐步詳解；75% 合格，合格才可進入下一課
- 幾何課題附「拖動頂點看重心」互動示範
- SVG 圖形可縮放；立體方塊用等軸測圖
- 進度、錯題本存在瀏覽器（localStorage）
- 深色字體大小設定、手機／平板版面

## 開發

```bash
npm install
npm start          # http://localhost:8080（python3 http.server）
npm test           # 引擎 + DOM 測試
npm run validate   # 檢查全部課題內容
```

不需要建置步驟：`docs/` 就是網站本體，直接部署即可。

## 專案結構

```
docs/
  index.html
  assets/js/        引擎（core / template / grade / session / figure / ui）
  assets/css/
  content/
    curriculum.json 121 課題大綱
    topics/g1..g9.json 課題題庫
    lessons/g1..g9.json 詳盡教材
    games.json 課題 → 互動遊戲設定
test/               單元與介面測試
tools/              大綱生成、內容檢查
```

## 內容格式

見 [docs/content-schema.md](docs/content-schema.md)。
每題由 `{...}` 運算式＋亂數參數生成；不能生成時回退固定題。

## 部署

GitHub Pages，來源：`main` 分支 `/docs`。
網址：https://hayes314.github.io/math-olympiad-app/

## 文件

- [PLAN.md](PLAN.md) — 開發計畫（範圍、架構、里程碑、風險）
- [docs/content-schema.md](docs/content-schema.md) — 內容格式

## 授權

待定。
