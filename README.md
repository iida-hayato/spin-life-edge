# Spin-Life Edge (Minimal) — README

> **目的**
> “セル（C/R/S）⇄辺（±1/0 の風）”の**二層・二相**モデルを最小構成で検証するためのプロジェクト。
> p5.ts（TypeScript＋p5.js）でブラウザ上に実装し、GitHub Pages で公開できるテンプレートです。

---

## 1. 概要

* **セル状態**: `0=Stop`, `1=Clock(C)`, `2=Reverse(R)`
* **辺状態**: 向き(WestToEast, SouthToNorth)に沿った `+1/-1/0` の流れ
  * 例: `+1` は西→東 or 南→北への流れ、`-1` は逆向き、`0` は静止
* **1 tick の流れ**（同期更新・ダブルバッファ）
ただし今後、偶数tickと奇数tickでセルと辺を順番に更新する案もあり
  1. **Edge集約**（直角伝搬を含む）：辺が**同セル内の直角方向**の情報を取り込み、中間値を作る
  2. **Edge相互作用**：打ち消し・飽和など**辺同士の衝突則**を適用
  3. **Edge→Cell 反映**：セルは**入射辺の合計** `m` に閾値 `τ` を当てて C/R/S へ更新
  4. **Cell→Edge 生成**：新しいセル状態から**出射辺**を初期化（次 tick の入力を作る）

---

## 2. 仕様

### 2.1 格子・境界

* 格子: 2D 正方格子（幅 `W` × 高さ `H`）
* 近傍: von Neumann（上下左右）
* 境界: **トーラス**（周期境界）

### 2.2 状態

```ts
type CellState = 0 | 1 | 2; // 0=Stop, 1=Clock, 2=Reverse

// 出射エッジ（各セルから 4 方向へ）
outE[y][x]: number; // +1/-1/0
outW[y][x]: number;
outN[y][x]: number;
outS[y][x]: number;
```

### 2.3 更新則（厳密）

**(A) Edge集約（直角伝搬＋慣性）**
セル (x,y) 内で直角方向の和をとって、作業バッファ `tmp*` を作成：

```ts
tmpE = λ * (outN + outS) + α * outE;
tmpW = λ * (outN + outS) + α * outW;
tmpN = λ * (outE + outW) + α * outN;
tmpS = λ * (outE + outW) + α * outS;
```

* 既定: `λ=1`, `α=0`（最小）
* 目的: **斜め方向**への影響（= 8 近傍相当）を 1 tick で誘起

**(B) Edge相互作用（打ち消し／飽和）**
最小は**符号化＋打ち消し**：

```ts
// 連続値にしない最小版：sign で離散化
tildeE = sign(tmpE); // sign(x) in {-1,0,+1}
tildeW = sign(tmpW);
tildeN = sign(tmpN);
tildeS = sign(tmpS);
```

（オプションで飽和和 `clip(tmp, -cmax, cmax)` も可）

**(C) ストリーミング（隣接セルへ搬送）**
周期境界で入射を集める：

```ts
inW[y][x] = tildeE[y][x-1];
inE[y][x] = tildeW[y][x+1];
inN[y][x] = tildeS[y-1][x];
inS[y][x] = tildeN[y+1][x];
```

**(D) Edge→Cell 反映（outer-totalistic 風）**

```ts
m = inE + inW + inN + inS;
nextCell =
  m >  τ ? 1 :
  m < -τ ? 2 :
           0 ;
```

* 既定 `τ=0`（引き分けは Stop）。`τ≥1` で境界のギザ抑制。

**(E) Cell→Edge 生成（キラル出射の最小案）**

```ts
if (nextCell===1) { outE=+1; outN=+1; outW=0; outS=0; }
else if (nextCell===2){ outW=-1; outS=-1; outE=0; outN=0; }
else { outE=outW=outN=outS=0; }
```

---

## 3. 実装内容（最小）

### 3.1 ディレクトリ構成

```
spin-life-edge/
  ├── src/
  │   ├── engine.ts     # ルール実装（状態・step関数）
  │   ├── sketch.ts     # p5.ts描画＆簡易UI
  │   └── types.ts      # 型（任意）
  ├── index.html
  ├── vite.config.ts    # GitHub Pages 対応(base:'./')
  ├── package.json
  └── README.md
```

### 3.2 主要 API（engine）

```ts
export interface Params { W:number; H:number; tau:number; lambda?:number; alpha?:number; }
export class Engine {
  constructor(p: Params);
  randomize(pC=0.48, pR=0.48): void; // 初期化
  step(): void;                      // 1 tick 実行（A→B→C→D→E）
  // 公開フィールド: s(セル), outE/outW/outN/outS
}
```

### 3.3 UI（sketch）

* キー操作:

  * `Space`: 手動 step
  * `r`: ランダム初期化
  * `t/T`: `tau` -/+
  * `l/L`: `lambda` -/+
  * `f/F`: tick-per-frame -/+
* キャンバス: セル塗り潰し（Stop=暗、Clock=青系、Reverse=赤系）

---

## 4. セットアップ

```bash
# 1) 生成
npm create vite@latest spin-life-edge -- --template vanilla-ts
cd spin-life-edge
npm i p5

# 2) ファイルを配置（src/engine.ts, src/sketch.ts, index.html, vite.config.ts）

# 3) 実行
npm run dev

# 4) ビルド & 公開（GitHub Pages）
npm run build            # dist/ 生成
# もしくは outDir を docs/ にして Pages: main /docs を選択
```

`vite.config.ts`（GitHub Pages の相対パス対策）:

```ts
import { defineConfig } from 'vite';
export default defineConfig({ base: './' });
```

---

## 5. 技術方針

* **TypeScript / p5.js**

  * ブラウザ即動作、共有が容易。
  * ルール（`engine.ts`）と描画（`sketch.ts`）を**厳密に分離**し、アルゴリズム差し替えを容易にする。

* **同期更新・ダブルバッファ**

  * すべての読みは時刻 `t`、書きは `t+Δ`（作業→次）で行い、レース条件を排除。

* **O(WH)** 実装

  * 各相が格子サイズに線形でスケール。ブラウザで 200×150 程度なら快適。

* **パラメータの少なさ**

  * 最小は `τ, λ, α` の 3 つ。徐々に**衝突則・ノイズ**を足して相図を拡張する。

---

## 6. 拡張ロードマップ（任意）

1. **衝突則のバリエーション**

* 完全打ち消し / 優勢符号 / 飽和和（`cmax`）/ 摩擦（減衰 `γ`）

2. **セル側の慣性**

* 「自己票」重み `w` を導入： `m' = m + w*[x==C] - w*[x==R]`

3. **確率ノイズ**

* 確率 `ε` でセル or 辺をランダムフリップ（臨界性探索）

4. **近傍の多様化**

* Moore 8 近傍（セル集計のみ）／辺チャンネルの追加（NE/SE/NW/SW）

5. **メトリクス**

* C/R 比、界面長、循環ヒートマップ `ω = E - N - W + S`、自己相関、到達時間

6. **出力**

* 連番 PNG → GIF、CSV/JSON ログ（`docs/` に置いて Pages で閲覧）

---

## 7. テスト方針（軽量）

* **決定性**: 同一 seed とパラメータで**完全再現**
* **不変量チェック**（例）

  * `τ=∞` なら全 Stop に収束
  * 全 C / 全 R / 全 S は**固定点**であること
* **単発ユニット**

  * 1 セルに C を置いたとき、次 tick の影響が 8 方向に及ぶ（λ>0）
  * 打ち消し則: 逆向き同強度で 0 になること

---

## 8. ライセンス（例）

MIT License（任意で変更可）

---

## 9. GitHub Pages 公開メモ

- 公開状態のタスク整理は `docs/github-pages-todo.md` を参照
- 自動デプロイは GitHub Actions `Deploy to GitHub Pages` ワークフローを利用
- 初回公開時は GitHub のリポジトリ設定で Pages の公開元を `GitHub Actions` に切り替える必要あり
- 公開 URL が確定したら README の冒頭に追記すると利用者が迷わない

---

## 付録：サンプル実装（要点のみ）

`src/engine.ts`（省略版の骨子）

```ts
export type CellState = 0 | 1 | 2;
export interface Params { W:number; H:number; tau:number; lambda?:number; alpha?:number; }

export class Engine {
  W:number; H:number; tau:number; lambda:number; alpha:number;
  s: CellState[][];
  outE:number[][]; outW:number[][]; outN:number[][]; outS:number[][];
  inE:number[][];  inW:number[][];  inN:number[][];  inS:number[][];

  constructor(p:Params){
    this.W=p.W; this.H=p.H; this.tau=p.tau;
    this.lambda=p.lambda ?? 1; this.alpha=p.alpha ?? 0;
    const z = () => Array.from({length:this.H},()=>Array(this.W).fill(0));
    this.s = Array.from({length:this.H},()=>Array(this.W).fill(0 as CellState));
    this.outE=z(); this.outW=z(); this.outN=z(); this.outS=z();
    this.inE=z();  this.inW=z();  this.inN=z();  this.inS=z();
  }

  private wrapX(x:number){ const W=this.W; return (x%W+W)%W; }
  private wrapY(y:number){ const H=this.H; return (y%H+H)%H; }

  randomize(pC=0.48,pR=0.48){
    for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){
      const r=Math.random(); this.s[y][x] = r<pC?1 : (r<pC+pR?2:0);
    }
  }

  private edgeAggregateAndInteract(){
    const H=this.H,W=this.W, λ=this.lambda, α=this.alpha;
    const tE=this.zero(),tW=this.zero(),tN=this.zero(),tS=this.zero();
    // 直角集約 + 慣性
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      tE[y][x] = Math.sign(λ*(this.outN[y][x]+this.outS[y][x]) + α*this.outE[y][x]);
      tW[y][x] = Math.sign(λ*(this.outN[y][x]+this.outS[y][x]) + α*this.outW[y][x]);
      tN[y][x] = Math.sign(λ*(this.outE[y][x]+this.outW[y][x]) + α*this.outN[y][x]);
      tS[y][x] = Math.sign(λ*(this.outE[y][x]+this.outW[y][x]) + α*this.outS[y][x]);
    }
    // ストリーミング（周期境界）
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const xl=this.wrapX(x-1), xr=this.wrapX(x+1), yu=this.wrapY(y-1), yd=this.wrapY(y+1);
      this.inW[y][x] = tE[y][xl];
      this.inE[y][x] = tW[y][xr];
      this.inN[y][x] = tS[yu][x];
      this.inS[y][x] = tN[yd][x];
    }
  }

  private edgeToCellAndEmit(){
    const nextS = Array.from({length:this.H},()=>Array(this.W).fill(0 as CellState));
    const nE=this.zero(), nW=this.zero(), nN=this.zero(), nS=this.zero();
    for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){
      const m = this.inE[y][x]+this.inW[y][x]+this.inN[y][x]+this.inS[y][x];
      const ns:CellState = (m> this.tau)?1 : (m< -this.tau?2:0);
      nextS[y][x] = ns;
      if (ns===1){ nE[y][x]=+1; nN[y][x]=+1; }
      else if (ns===2){ nW[y][x]=-1; nS[y][x]=-1; }
    }
    this.s=nextS; this.outE=nE; this.outW=nW; this.outN=nN; this.outS=nS;
  }

  step(){ this.edgeAggregateAndInteract(); this.edgeToCellAndEmit(); }

  private zero(){ return Array.from({length:this.H},()=>Array(this.W).fill(0)); }
}
```

---

