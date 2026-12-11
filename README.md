# 香港奧數練習 App

小一至中三（香港）奧數學習與溫習網頁。純前端，離線可用。

## 狀態

規劃階段。開發計畫見 [PLAN.md](PLAN.md)。

## 內容

- [PLAN.md](PLAN.md) — 開發計畫：範圍、架構、出題引擎、里程碑、驗收
- [curriculum.json](curriculum.json) — 9 個年級、5 大板塊、121 個課題
- [tools/build-curriculum.mjs](tools/build-curriculum.mjs) — 由精簡清單生成大綱

## 大綱統計

| 年級 | 課題數 |
|---|---|
| 小一 ~ 小三 | 44 |
| 小四 ~ 小六 | 45 |
| 中一 ~ 中三 | 32 |
| **合計** | **121** |

其中 96 個課題可隨機生成題目，6 個混合，19 個固定題庫；
48 個含圖（SVG 44、Three.js 4）。

## 重建大綱

```bash
cd tools
node build-curriculum.mjs        # 覆寫 ../curriculum.json
node build-curriculum.mjs --check  # 只印統計
```

## 技術方向

- 靜態 SPA：HTML / CSS / JS（ES Modules）
- 2D 圖形：SVG（可縮放不失真）
- 3D：Three.js，只用於方塊堆疊、三視圖、圓柱圓錐、立體展開
- 數學排版：KaTeX（本地打包）
- 儲存：localStorage + 匯出／匯入 JSON
- 合格線：75%（得分 ≥ ceil(0.75 × 題數)）

## 授權

待定。
