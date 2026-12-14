# 內容格式（給作者與 AI 用）

每個年級一個檔案：`docs/content/topics/gN.json`，內容是**課題物件陣列**。
課題 `id` 必須與 `docs/content/curriculum.json` 完全一致，且不可增減。

```json
{
  "id": "g1.logic.balance",
  "intro": [
    "天平兩邊平衡，代表兩邊重量相等。",
    "多層代換先找最小的單位，再一層一層換上去。"
  ],
  "tip": "先換成同一種物品再比較（可省略）",
  "practice": {
    "generator": {
      "params": { "a": "int(2,4)", "b": "int(2,5)" },
      "constraints": ["a*b <= 40"],
      "prompt": "1 個蘋果 = {a} 個橙，1 個橙 = {b} 粒糖。1 個蘋果 = ? 粒糖。",
      "answer": "a*b",
      "solution": ["1 個蘋果 = {a} 個橙", "1 個橙 = {b} 粒糖", "{a} × {b} = {a*b} 粒糖"],
      "choices": ["a+b", "a*b+1", "a*b-1"]
    },
    "fixed": [
      {
        "prompt": "1 個西瓜 = 3 個蘋果，1 個蘋果 = 4 個橙。1 個西瓜 = ? 個橙。",
        "answer": "12",
        "solution": ["1 個西瓜 = 3 × 4 = 12 個橙"]
      }
    ]
  }
}
```

## 規則

- `intro`：1–3 段，繁體中文（香港用語），可用 `<b>` `<br>` `<span class="hl">`。
  不要用 Markdown。
- `practice` 至少要有 `generator` 或 `fixed` 其中一個：
  - 有 `generator`：`fixed` 建議 3 題（作後備）
  - 無 `generator`：`fixed` 必須 5 題
- 每題必須有 `prompt`、`answer`、`solution`（1–4 步）。
- 答案盡量是數字或分數（`3/4`）。文字答案必須唯一且簡短。
- 出題文字與解答裡的 `{...}` 是運算式，會用亂數代入後計算。

## 運算式

可用：`+ - * / % ^`、括號、比較 `<= >= == !=`、`? :`、`&& ||`。
函數：`abs min max floor ceil round sqrt pow gcd lcm mod frac sign`。
`frac(a,b)` 會排成分數（例如 `{frac(3,4)}`）。

參數抽樣（只寫在 `params`）：
- `int(2,9)`：2–9 的整數
- `pick(2,3,5)`：從中抽一個
- `int(2,9)*2`：可組合運算

`constraints` 是條件陣列，全部成立才採用該組亂數；不成立會重新抽。

## 圖形（可省略）

```json
"figure": {
  "kind": "triangle",
  "points": [[80,220], [300,220], [80,60]],
  "labels": [
    { "edge": 0, "text": "8 cm" },
    { "edge": 1, "text": "?" }
  ],
  "rightAngle": 2
}
```

- 座標範圍 0–360（x）、0–260（y），會自動縮放。
- `points` 可用參數，例如 `["a", 0]`。
- 支援 `kind`：`triangle`、`polygon`、`rect`（`x,y,w,h`）、`grid`（`cols,rows,walls`）、`cubes`（`heights` 二維陣列）。
- 圖形只作輔助，畫不出來時系統會略過，不影響作答。

## 品質要求

- 數學必須正確；先自己算一次答案，再寫詳解。
- 數字要合理（邊長、角度、比例），不要出現負邊長或 0 邊。
- 用香港術語：畢氏定理、全等、相似、整除、餘數、質數。
- 每題只能有一個正確答案，選擇題干擾項必須是常見錯誤。
- 語言簡潔，避免長篇大論；小一用小一聽得懂的說法。

## 題型變化（variants）

同一課題可以有多個出題模板，避免每次都是同一條題：

```json
"practice": {
  "generator": { "…原本的模板…" },
  "variants": [
    { "params": {...}, "prompt": "另一種問法…", "answer": "…", "solution": [...] }
  ],
  "fixed": [...]
}
```

- 引擎會把 `generator` 和 `variants` 一起隨機抽。
- 每個 variant 的結構要**真的不同**（例如：由「求總和」改成「求缺失的加數」、由文字題改成圖形題），不要只換數字。
- 每個課題至少要有 **2 個模板**，或 **8 題以上固定題**。
- variant 的格式與 generator 完全相同（params / constraints / prompt / answer / solution / choices / figure）。
