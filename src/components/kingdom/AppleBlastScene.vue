<script setup lang="ts">
import type { AppleBlastChoice } from '@/utils/typingArcade'

withDefaults(defineProps<{
  choices: AppleBlastChoice[]
  character: string
  words?: string
  feedbackState?: 'idle' | 'correct' | 'wrong'
  points?: number
}>(), {
  words: '',
  feedbackState: 'idle',
  points: 0,
})

defineEmits<{
  replay: []
}>()

const SPARKS = Array.from({ length: 18 }, (_, index) => {
  const angle = (Math.PI * 2 * index) / 18 + 0.12
  const distance = 34 + (index % 4) * 17
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: 5 + (index % 3) * 4,
    delay: (index % 5) * 22,
  }
})
</script>

<template>
  <div class="apple-blast" :class="`is-${feedbackState}`">
    <span class="sun-glow" aria-hidden="true" />
    <span class="cloud cloud-one" aria-hidden="true" />
    <span class="cloud cloud-two" aria-hidden="true" />

    <div class="clue-strip">
      <button class="clue-listen" type="button" aria-label="重听读音" @click.stop="$emit('replay')">🔊</button>
      <div
        class="clue-copy"
        role="button"
        tabindex="0"
        aria-label="朗读生字和词语"
        @click="$emit('replay')"
        @keydown.enter.prevent="$emit('replay')"
        @keydown.space.prevent="$emit('replay')"
      >
        <p class="clue-line">听一听，输入拼音，打中「<b>{{ character }}</b>」苹果</p>
        <p v-if="words" class="clue-words">{{ words }}</p>
      </div>
    </div>

    <div class="apple-orchard" role="group" aria-label="根据读音找出对应的苹果">
      <div
        v-for="(choice, index) in choices"
        :key="choice.id"
        class="apple-option"
        :class="{ 'is-target': choice.isTarget, 'is-other': !choice.isTarget }"
        :style="{ '--bob-delay': `${index * -0.63}s` }"
        :aria-label="`苹果：${choice.character}`"
      >
        <div class="apple-fruit">
          <span class="fruit-glint" aria-hidden="true" />
          <span class="apple-glyph">{{ choice.character }}</span>

          <template v-if="feedbackState === 'correct' && choice.isTarget">
            <span class="mini-ring" aria-hidden="true" />
            <span
              v-for="(spark, sparkIndex) in SPARKS"
              :key="sparkIndex"
              class="mini-spark"
              aria-hidden="true"
              :style="{
                '--mx': `${spark.x}px`,
                '--my': `${spark.y}px`,
                '--msize': `${spark.size}px`,
                '--mdelay': `${spark.delay}ms`,
              }"
            />
          </template>
        </div>
        <span v-if="feedbackState === 'correct' && choice.isTarget && points > 0" class="mini-score" aria-hidden="true">
          +{{ points }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.apple-blast {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 700px;
  margin: 0 auto;
  padding: 12px 16px 10px;
  border-radius: 26px;
  overflow: visible;
  background:
    radial-gradient(circle at 88% 0%, rgba(255, 242, 176, 0.98) 0%, rgba(255, 204, 139, 0.3) 26%, transparent 52%),
    linear-gradient(180deg, #fff1c7 0%, #ffe5cb 44%, #ffd4c1 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.74),
    0 18px 38px rgba(165, 91, 39, 0.13);
}

.sun-glow {
  position: absolute;
  z-index: -1;
  top: -44px;
  right: 7%;
  width: 118px;
  height: 118px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.96) 0 22%, rgba(255, 210, 103, 0.72) 44%, transparent 70%);
  filter: blur(2px);
  pointer-events: none;
}

.cloud {
  position: absolute;
  z-index: -1;
  width: 86px;
  height: 22px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.5);
  filter: blur(1px);
  animation: cloud-drift 10s ease-in-out infinite alternate;
  pointer-events: none;
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  background: inherit;
  border-radius: 50%;
}

.cloud::before { width: 35px; height: 35px; top: -16px; left: 15px; }
.cloud::after { width: 26px; height: 26px; top: -11px; right: 15px; }
.cloud-one { left: 7%; top: 28px; }
.cloud-two { right: 31%; top: 64px; width: 62px; opacity: 0.7; animation-delay: -4s; }

.clue-strip {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 40px;
}

.clue-listen {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid rgba(196, 99, 56, 0.25);
  background: rgba(255, 255, 255, 0.75);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(155, 73, 26, 0.12);
  transition: transform 0.15s, background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.clue-listen:hover { transform: scale(1.08); background: #fff; }
.clue-listen:active { transform: scale(0.92); }

.clue-copy { text-align: left; min-width: 0; cursor: pointer; }

.clue-line {
  margin: 0;
  color: #7a4229;
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.35;
}

.clue-line b {
  display: inline-block;
  color: #d94832;
  font-size: 1.35em;
  line-height: 1;
  vertical-align: -0.08em;
  text-shadow: 0 1px 0 #fff;
}

.clue-words {
  margin: 1px 0 0;
  color: rgba(122, 66, 41, 0.72);
  font-size: 0.7rem;
}

.apple-orchard {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.apple-option {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.apple-fruit {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(56px, 15vw, 86px);
  aspect-ratio: 1 / 0.92;
  border-radius: 48% 48% 47% 47% / 52% 52% 48% 48%;
  background:
    radial-gradient(circle at 29% 22%, rgba(255, 255, 255, 0.86) 0 5%, rgba(255, 255, 255, 0.18) 14%, transparent 30%),
    radial-gradient(circle at 75% 82%, rgba(102, 0, 27, 0.46) 0%, transparent 47%),
    linear-gradient(145deg, #ff8174 0%, #ee3e55 44%, #bb1e44 100%);
  box-shadow:
    inset -10px -13px 19px rgba(80, 0, 27, 0.28),
    inset 6px 8px 11px rgba(255, 255, 255, 0.18),
    0 11px 20px rgba(137, 40, 37, 0.25),
    0 0 0 5px rgba(255, 255, 255, 0.34);
  transform-origin: 50% 100%;
  animation: apple-bob 3.1s ease-in-out infinite;
  animation-delay: var(--bob-delay, 0s);
  transition: box-shadow 0.2s;
}

.apple-fruit::before {
  content: '';
  position: absolute;
  top: 7%;
  left: 50%;
  width: 5px;
  height: 18px;
  border-radius: 4px 4px 1px 1px;
  background: linear-gradient(90deg, #7f4c22, #c58b45 62%, #6e421f);
  transform: translate(-50%, -70%) rotate(5deg);
}

.apple-fruit::after {
  content: '';
  position: absolute;
  top: 6%;
  left: calc(50% + 3px);
  width: 20px;
  height: 12px;
  border-radius: 2% 100% 2% 100%;
  background: linear-gradient(135deg, #93dd98, #3e9957);
  transform: translateY(-56%) rotate(-27deg);
  box-shadow: 1px 2px 3px rgba(23, 78, 35, 0.16);
}

.fruit-glint {
  position: absolute;
  top: 16%;
  left: 20%;
  width: 30%;
  height: 18%;
  border-radius: 50%;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.02));
  transform: rotate(-26deg);
  pointer-events: none;
}

.apple-glyph {
  position: relative;
  z-index: 2;
  color: #fff;
  font-size: clamp(1.55rem, 5.3vw, 2.35rem);
  font-weight: 800;
  line-height: 1;
  text-shadow: 0 2px 0 rgba(105, 0, 26, 0.25), 0 5px 10px rgba(64, 0, 20, 0.22);
}

.apple-option.is-other {
  transition: opacity 0.3s, transform 0.3s;
}

.is-wrong .apple-fruit {
  animation: apple-wrong 0.46s ease-in-out;
}

.is-correct .apple-option.is-target .apple-fruit {
  animation: apple-blast 0.86s cubic-bezier(0.2, 1.3, 0.3, 1) forwards;
}

.is-correct .apple-option.is-other {
  opacity: 0.25;
  transform: translateY(8px) scale(0.8);
}

.mini-ring {
  position: absolute;
  z-index: 3;
  top: 50%;
  left: 50%;
  width: 78px;
  height: 78px;
  margin: -39px 0 0 -39px;
  border: 3px solid rgba(255, 220, 130, 0.94);
  border-radius: 50%;
  box-shadow: 0 0 18px rgba(255, 165, 75, 0.7), inset 0 0 12px rgba(255, 255, 255, 0.3);
  animation: mini-ring-out 0.68s ease-out forwards;
  pointer-events: none;
}

.mini-spark {
  position: absolute;
  z-index: 4;
  top: 50%;
  left: 50%;
  width: var(--msize);
  height: var(--msize);
  border-radius: 50%;
  background: #ffe59a;
  box-shadow: 0 0 8px #ffb34f;
  pointer-events: none;
  animation: mini-spark-out 0.6s cubic-bezier(0.15, 0.68, 0.32, 1) var(--mdelay) forwards;
}

.mini-spark:nth-of-type(3n) {
  border-radius: 0;
  background: #ff9b69;
  clip-path: polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%);
}

.mini-score {
  position: absolute;
  z-index: 6;
  top: 45%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 1px 12px 3px;
  border-radius: 999px;
  background: rgba(120, 46, 20, 0.76);
  box-shadow: 0 6px 16px rgba(105, 41, 10, 0.26), inset 0 0 0 1px rgba(255, 233, 161, 0.38);
  color: #fff7c4;
  font-size: 2rem;
  font-weight: 900;
  line-height: 1;
  text-shadow: 0 1px 0 rgba(95, 20, 0, 0.6);
  animation: mini-score-rise 0.86s cubic-bezier(0.16, 0.8, 0.3, 1) forwards;
  pointer-events: none;
}

@keyframes cloud-drift {
  from { transform: translateX(-10px); }
  to { transform: translateX(14px); }
}

@keyframes apple-bob {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-7px) rotate(2deg); }
}

@keyframes apple-wrong {
  0%, 100% { transform: translateX(0) rotate(0); }
  20% { transform: translateX(-8px) rotate(-5deg); }
  40% { transform: translateX(8px) rotate(5deg); }
  60% { transform: translateX(-5px) rotate(-3deg); }
  80% { transform: translateX(5px) rotate(2deg); }
}

@keyframes apple-blast {
  0% { transform: scale(1) rotate(0); opacity: 1; }
  25% { transform: scale(1.18) rotate(-5deg); filter: brightness(1.25); }
  50% { transform: scale(1.03) rotate(4deg); opacity: 1; }
  100% { transform: scale(0) rotate(18deg); opacity: 0; }
}

@keyframes mini-ring-out {
  0% { transform: scale(0.3); opacity: 1; }
  100% { transform: scale(2.25); opacity: 0; }
}

@keyframes mini-spark-out {
  0% { opacity: 0; transform: translate(0, 0) scale(0.3); }
  10% { opacity: 1; }
  72% { opacity: 1; transform: translate(var(--mx), var(--my)) scale(1) rotate(140deg); }
  100% { opacity: 0; transform: translate(var(--mx), var(--my)) scale(0.42) rotate(220deg); }
}

@keyframes mini-score-rise {
  0% { opacity: 0; transform: translate(-50%, 0) scale(0.5); }
  16% { opacity: 1; transform: translate(-50%, -60%) scale(1.2); }
  55% { opacity: 1; transform: translate(-50%, -110%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -170%) scale(0.9); }
}

@media (max-width: 420px) {
  .apple-blast { padding: 10px 10px 8px; border-radius: 20px; }
  .clue-strip { gap: 7px; min-height: 34px; }
  .clue-listen { width: 32px; height: 32px; }
  .clue-line { font-size: 0.78rem; }
  .clue-words { font-size: 0.64rem; }
  .apple-orchard { gap: 2px; }
  .apple-option.is-other { opacity: 1; }
}

@media (max-height: 600px) {
  .clue-words { display: none; }
  .clue-line { font-size: 0.8rem; }
  .apple-blast { padding-top: 7px; padding-bottom: 5px; }
  .apple-orchard { margin-top: 0; }
}

@media (max-height: 500px) {
  .apple-blast { padding: 4px 10px; }
  .clue-strip { min-height: 28px; }
  .clue-listen { width: 28px; height: 28px; font-size: 0.9rem; }
  .clue-line { font-size: 0.74rem; }
  .apple-orchard { gap: 4px; }
  .apple-fruit { width: 46px; }
  .apple-glyph { font-size: 1.35rem; }
}

@media (prefers-reduced-motion: reduce) {
  .apple-fruit,
  .cloud,
  .mini-ring,
  .mini-spark,
  .mini-score {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .mini-spark { display: none; }
}
</style>
