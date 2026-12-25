<script setup lang="ts">
import appleShot from '../../screenshots/desktop-apple-blast.png'
import frogShot from '../../screenshots/desktop-frog-river.png'
import effectShot from '../../screenshots/desktop-gameplay.png'

const appVersion = __APP_VERSION__
</script>

<template>
  <div class="preview-page">
    <header class="preview-hero">
      <span class="preview-eyebrow">✨ v{{ appVersion }} 新玩法预览</span>
      <h1>打字广场，<br class="mobile-break" />多了两位新朋友</h1>
      <p class="preview-lead">
        输入拼音，打中汉字苹果；再输入拼音，带着小青蛙跳过河。
        一个解压，一个闯关，都是为正在学拼音的小朋友准备的。
      </p>
      <div class="preview-actions">
        <RouterLink to="/game/typing" class="preview-btn primary">去打字广场挑战 →</RouterLink>
        <RouterLink to="/game" class="preview-btn ghost">先看看拼音王国</RouterLink>
      </div>
      <p class="preview-hint">打字广场需累计 8 颗星解锁；已经解锁的话，点一下就能直接玩。</p>
    </header>

    <article class="game-preview apple-preview">
      <div class="shot-frame">
        <img :src="appleShot" alt="消灭苹果街机：4 个汉字苹果中一个被击中，碎片和星星火花四散" />
        <span class="shot-sticker">NEW</span>
      </div>
      <div class="preview-copy">
        <span class="preview-tag apple-tag">第 8 关 · 街机</span>
        <h2>🍎 消灭苹果</h2>
        <p>
          4 个苹果上写着不同的汉字。看提示字，输入它的拼音，就能把正确的苹果打爆！
        </p>
        <ul class="preview-points">
          <li><span>🎯</span> 先认字，再把它拼出来</li>
          <li><span>💥</span> 冲击波、碎片、火花和飘分</li>
          <li><span>🧠</span> 认错也没关系，听一听再试一次</li>
        </ul>
        <RouterLink to="/game/typing" class="text-link">去消灭苹果 →</RouterLink>
      </div>
    </article>

    <article class="game-preview frog-preview">
      <div class="shot-frame">
        <img :src="frogShot" alt="青蛙过河街机：答对后小青蛙在荷叶上跳起并溅起水花" />
        <span class="shot-sticker">NEW</span>
      </div>
      <div class="preview-copy">
        <span class="preview-tag frog-tag">第 9 关 · 街机</span>
        <h2>🐸 青蛙过河</h2>
        <p>
          一片荷叶就是一个拼音小台阶。输入提示字的拼音，小青蛙就向前跳一步，
          10 题刚好帮它跳过整条河。
        </p>
        <ul class="preview-points">
          <li><span>🌿</span> 10 片荷叶的蛇形过河路线</li>
          <li><span>💦</span> 跳跃、水花、涟漪和前进进度</li>
          <li><span>🏁</span> 答对一题，离对岸就近一步</li>
        </ul>
        <RouterLink to="/game/typing" class="text-link">去帮青蛙过河 →</RouterLink>
      </div>
    </article>

    <section class="impact-strip">
      <div class="impact-copy">
        <span class="preview-tag effect-tag">反馈升级</span>
        <h2>打中苹果，更有手感了</h2>
        <p>
          原有的打字关卡也一起升级：冲击波、36 枚苹果碎片、星星火花、彩带和屏幕柔光，
          让每一次答对都变成一场小小的庆祝。
        </p>
      </div>
      <img :src="effectShot" alt="经典拼音打字游戏中，答对苹果后出现粒子和分数提示" />
    </section>

    <p class="preview-footnote">
      两个新关卡都沿用同一套积分与星级规则，并分别有「苹果神枪手」「过河小勇士」贴纸。
      本页是 v{{ appVersion }} 的新玩法预览，完整内容请从拼音王国进入。
    </p>
  </div>
</template>

<style scoped>
.preview-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: var(--space-5) 0 var(--space-8);
}

.preview-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: clamp(28px, 6vw, 58px);
  border-radius: 30px;
  background:
    radial-gradient(circle at 86% 18%, rgba(255, 248, 195, 0.95) 0%, rgba(255, 209, 132, 0.5) 18%, transparent 42%),
    radial-gradient(circle at 8% 100%, rgba(255, 227, 234, 0.9) 0%, transparent 42%),
    linear-gradient(135deg, #fff5d8 0%, #ffe7d4 48%, #ffe1e4 100%);
  box-shadow: 0 18px 44px rgba(190, 124, 69, 0.14);
}

.preview-hero::after {
  content: '🍎';
  position: absolute;
  right: clamp(18px, 6vw, 70px);
  bottom: -24px;
  font-size: clamp(76px, 15vw, 160px);
  opacity: 0.1;
  transform: rotate(-14deg);
  z-index: -1;
  pointer-events: none;
}

.preview-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.8);
  color: #9b4b28;
  font-size: var(--font-size-sm);
  font-weight: 800;
  letter-spacing: 0.05em;
  box-shadow: 0 4px 12px rgba(177, 104, 46, 0.1);
}

.preview-hero h1 {
  margin: 16px 0 12px;
  color: #6d3524;
  font-size: clamp(2rem, 5.2vw, 3.5rem);
  font-weight: 900;
  line-height: 1.22;
  letter-spacing: 0.015em;
}

.mobile-break { display: none; }

.preview-lead {
  max-width: 680px;
  margin: 0;
  color: #7e503c;
  font-size: clamp(0.95rem, 1.7vw, 1.12rem);
  line-height: 1.85;
}

.preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.preview-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 22px;
  border-radius: var(--radius-full);
  font-size: 0.95rem;
  font-weight: 800;
  transition: transform 0.2s, box-shadow 0.2s;
}

.preview-btn:hover { transform: translateY(-2px); }

.preview-btn.primary {
  color: #fff;
  background: linear-gradient(135deg, #ff8c42, #f26a4c);
  box-shadow: 0 8px 18px rgba(224, 101, 53, 0.28);
}

.preview-btn.ghost {
  color: #86472d;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 0 0 0 1px rgba(148, 88, 52, 0.18);
}

.preview-hint {
  margin: 13px 0 0;
  color: rgba(111, 66, 43, 0.66);
  font-size: var(--font-size-sm);
}

.game-preview {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  align-items: stretch;
  overflow: hidden;
  border-radius: 26px;
  background: var(--color-surface);
  box-shadow: 0 14px 34px rgba(81, 77, 59, 0.1);
}

.frog-preview .shot-frame { order: 2; }
.frog-preview .preview-copy { order: 1; }

.shot-frame {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  background: #fff6e6;
}

.frog-preview .shot-frame { background: #e7f8fb; }

.shot-frame img {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 220px;
  object-fit: cover;
}

.shot-sticker {
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: #ff7649;
  color: #fff;
  font-size: 0.65rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  box-shadow: 0 4px 12px rgba(188, 82, 38, 0.25);
}

.preview-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: clamp(20px, 4vw, 34px);
}

.preview-tag {
  display: inline-block;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.03em;
}

.apple-tag { color: #b34d3c; background: #ffe9e0; }
.frog-tag { color: #286e70; background: #e0f6ef; }
.effect-tag { color: #8d5a19; background: #fff0c6; }

.preview-copy h2 {
  margin: 10px 0 8px;
  color: var(--color-text-primary);
  font-size: clamp(1.35rem, 2.6vw, 1.8rem);
  font-weight: 900;
}

.preview-copy p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.92rem;
  line-height: 1.8;
}

.preview-points {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 16px 0 18px;
  padding: 0;
  list-style: none;
  color: #43545d;
  font-size: 0.86rem;
}

.preview-points li {
  display: flex;
  align-items: flex-start;
  gap: 7px;
}

.preview-points span { flex-shrink: 0; }

.text-link {
  color: #dc7435;
  font-size: 0.88rem;
  font-weight: 800;
}

.text-link:hover { text-decoration: underline; }

.impact-strip {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  align-items: center;
  gap: var(--space-6);
  padding: clamp(20px, 4vw, 32px);
  border-radius: 26px;
  background:
    radial-gradient(circle at 0% 100%, rgba(255, 223, 169, 0.55) 0%, transparent 42%),
    #fffaf2;
  box-shadow: 0 10px 28px rgba(147, 111, 62, 0.08);
}

.impact-copy h2 {
  margin: 10px 0 8px;
  color: var(--color-text-primary);
  font-size: clamp(1.15rem, 2.3vw, 1.5rem);
  font-weight: 900;
}

.impact-copy p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.88rem;
  line-height: 1.8;
}

.impact-strip img {
  display: block;
  width: 100%;
  border-radius: 16px;
  box-shadow: 0 10px 24px rgba(114, 73, 30, 0.12);
}

.preview-footnote {
  margin: 0;
  padding: 0 var(--space-2);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  line-height: 1.8;
  text-align: center;
}

@media (max-width: 760px) {
  .preview-page { gap: var(--space-4); padding-top: var(--space-3); }
  .preview-hero { border-radius: 22px; }
  .mobile-break { display: inline; }
  .game-preview { grid-template-columns: 1fr; border-radius: 20px; }
  .frog-preview .shot-frame,
  .frog-preview .preview-copy { order: initial; }
  .shot-frame img { min-height: 0; }
  .preview-copy { padding: 20px; }
  .impact-strip { grid-template-columns: 1fr; gap: 16px; border-radius: 20px; }
  .impact-strip img { order: 2; }
  .preview-actions { gap: 8px; }
  .preview-btn { min-height: 42px; padding: 0 16px; font-size: 0.86rem; }
}

@media (prefers-reduced-motion: reduce) {
  .preview-btn { transition: none; }
}
</style>
