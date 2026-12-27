<script setup lang="ts">
import PandaMascot from '@/components/common/PandaMascot.vue'
</script>

<template>
  <div class="home-page">
    <section class="hero">
      <PandaMascot mood="thinking" size="medium" showBubble bubbleText="你好呀！" />
      <div class="hero-text">
        <h1 class="hero-title">快乐拼音</h1>
        <p class="hero-subtitle">声母 · 韵母 · 整体认读音节</p>
        <p class="hero-dedication">💕 作者送给女儿的六一儿童节礼物</p>
      </div>
    </section>

    <section class="feature-cards">
      <RouterLink to="/browser" class="feature-card card-read">
        <span class="feature-icon">📖</span>
        <div class="feature-text">
          <h2 class="feature-title">读一读</h2>
          <p class="feature-desc">认识声母和韵母，点一点听发音</p>
        </div>
      </RouterLink>

      <RouterLink to="/builder" class="feature-card card-build">
        <span class="feature-icon">🧩</span>
        <div class="feature-text">
          <h2 class="feature-title">拼一拼</h2>
          <p class="feature-desc">像搭积木一样，把拼音拼出来！</p>
        </div>
      </RouterLink>

      <RouterLink to="/game" class="feature-card card-play">
        <span class="feature-icon">🫧</span>
        <div class="feature-text">
          <h2 class="feature-title">玩一玩</h2>
          <p class="feature-desc">听辨、拼读和打字，闯关收集星星！</p>
        </div>
      </RouterLink>

      <RouterLink to="/preview" class="preview-banner">
        <span class="preview-banner-icon">🆕</span>
        <span class="preview-banner-text">
          <strong>新玩法预览</strong>
          <small>🍎 消灭苹果 · 🐸 青蛙过河</small>
        </span>
        <span class="preview-banner-arrow">→</span>
      </RouterLink>

      <a
        class="app-banner"
        href="https://github.com/ispace-top/HappyPinyin/releases/latest/download/HappyPinyin-android.apk"
        target="_blank"
        rel="noopener"
      >
        <span class="app-banner-icon">📱</span>
        <span class="app-banner-text">
          <strong>下载 Android App</strong>
          <small>手机 / 平板直接安装 · 无需部署</small>
        </span>
        <span class="app-banner-arrow">↓</span>
      </a>
    </section>

    <section class="tips">
      <div class="tip">
        <span class="tip-icon">💡</span>
        <span>点击卡片上的 <strong>🔈</strong> 按钮可以听发音哦</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-6) 0;
}

.hero {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: 0;
}

.hero-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.hero-title {
  font-size: var(--font-size-2xl);
  font-weight: 800;
  color: var(--color-brand-orange);
  letter-spacing: 0.06em;
}

.hero-subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.hero-dedication {
  font-size: var(--font-size-xs);
  color: #E8839A;
  font-weight: 500;
  margin-top: var(--space-1);
}

.feature-cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  max-width: 420px;
}

.feature-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-6);
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  border-left: 4px solid transparent;
  box-shadow: var(--shadow-card);
  transition: all var(--transition-normal);
  cursor: pointer;
  position: relative;
}

.feature-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-elevated);
}

.card-read {
  border-left-color: var(--color-initial);
}

.card-build {
  border-left-color: var(--color-brand-orange);
}

.card-play {
  border-left-color: var(--color-game, #4ECDC4);
}

.card-play .feature-icon { background: rgba(78, 205, 196, 0.12); }

.feature-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-neutral-50);
  border-radius: var(--radius-md);
}

.card-read .feature-icon { background: var(--color-initial-light); }
.card-build .feature-icon { background: var(--color-brand-orange-bg); }

.preview-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-lg);
  color: #8c4b32;
  background: linear-gradient(120deg, #fff4d5, #ffe7e5);
  box-shadow: inset 0 0 0 1px rgba(213, 132, 89, 0.14);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.preview-banner:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(180, 114, 72, 0.14);
}

.preview-banner-icon { font-size: 1.25rem; }

.preview-banner-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.preview-banner-text strong { font-size: var(--font-size-sm); }
.preview-banner-text small { color: #9b6b58; font-size: var(--font-size-xs); }
.preview-banner-arrow { color: #e07a4c; font-size: 1.2rem; font-weight: 700; }

.app-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-lg);
  color: #27625f;
  background: linear-gradient(120deg, #e8f9f1, #e5f2fb);
  box-shadow: inset 0 0 0 1px rgba(67, 148, 143, 0.15);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.app-banner:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(68, 143, 153, 0.14);
}

.app-banner-icon { font-size: 1.25rem; }

.app-banner-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.app-banner-text strong { font-size: var(--font-size-sm); }
.app-banner-text small { color: #5f8586; font-size: var(--font-size-xs); }
.app-banner-arrow { color: #3e9998; font-size: 1.2rem; font-weight: 700; }

.feature-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  flex: 1;
}

.feature-title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

.feature-desc {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
}

.tips {
  width: 100%;
  max-width: 420px;
}

.tip {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: var(--color-brand-orange-bg);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.tip-icon {
  font-size: var(--font-size-lg);
  flex-shrink: 0;
}

@media (min-width: 768px) {
  .feature-cards {
    flex-direction: column;
    max-width: 500px;
  }

  .hero-title {
    font-size: 3.5rem;
  }
}

@media (min-width: 1024px) {
  .home-page {
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: var(--space-12);
    min-height: calc(100dvh - var(--header-height) - 80px);
    max-width: 1000px;
    margin: 0 auto;
    padding: 0;
  }

  .hero {
    flex-direction: column;
    align-items: center;
    gap: var(--space-4);
    flex-shrink: 0;
  }

  .hero-text { align-items: center; }

  .hero-title { font-size: var(--font-size-2xl); }
  .hero-subtitle { font-size: var(--font-size-sm); }

  .feature-cards {
    flex: 1;
    max-width: 420px;
  }

  .tips { display: none; }
}
</style>
