<script setup lang="ts">
import { computed } from 'vue'
import { buildFrogSteps, frogCompletedSteps } from '@/utils/typingArcade'

const props = withDefaults(defineProps<{
  total: number
  currentRound: number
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

const SPLASHES = Array.from({ length: 16 }, (_, index) => {
  const angle = -Math.PI * 0.95 + (Math.PI * 0.9 * index) / 15
  const distance = 28 + (index % 4) * 9
  return {
    x: Math.cos(angle) * distance,
    y: -Math.abs(Math.sin(angle)) * distance - 3,
    size: 4 + (index % 3) * 3,
    delay: (index % 4) * 18,
  }
})

const stepPositions = computed(() => buildFrogSteps(props.total))

const frogPosition = computed(() => {
  const index = Math.min(Math.max(0, props.currentRound), Math.max(0, props.total - 1))
  return stepPositions.value[index] ?? { x: 10, y: 31 }
})

const frogStyle = computed(() => ({
  left: `${frogPosition.value.x}%`,
  top: `${frogPosition.value.y}%`,
}))

const routePoints = computed(() =>
  stepPositions.value.map(point => `${point.x},${point.y}`).join(' '),
)

const completedSteps = computed(() => frogCompletedSteps(props.currentRound, props.total, props.feedbackState))

const startFlagStyle = computed(() => {
  const point = stepPositions.value[0] ?? { x: 10, y: 31 }
  return { left: `${point.x}%`, top: `${point.y}%` }
})
const finishFlagStyle = computed(() => {
  const point = stepPositions.value[stepPositions.value.length - 1] ?? { x: 10, y: 72 }
  return { left: `${point.x}%`, top: `${point.y}%` }
})
</script>

<template>
  <div class="frog-scene" :class="`is-${feedbackState}`">
    <span class="sky-sun" aria-hidden="true" />
    <span class="sky-cloud cloud-one" aria-hidden="true" />
    <span class="sky-cloud cloud-two" aria-hidden="true" />

    <div class="frog-header">
      <button class="frog-listener" type="button" aria-label="重听读音" @click.stop="$emit('replay')">🔊</button>
      <div
        class="frog-prompt"
        role="button"
        tabindex="0"
        aria-label="朗读生字和词语"
        @click="$emit('replay')"
        @keydown.enter.prevent="$emit('replay')"
        @keydown.space.prevent="$emit('replay')"
      >
        <p class="frog-rule">输入拼音，帮小青蛙跳过河</p>
        <p class="frog-question"><b>{{ character }}</b><span v-if="words">{{ words }}</span></p>
      </div>
      <span class="frog-progress" aria-label="过河进度">已跳 {{ completedSteps }} / {{ total }}</span>
    </div>

    <div class="pond">
      <span class="pond-glint glint-one" aria-hidden="true" />
      <span class="pond-glint glint-two" aria-hidden="true" />
      <svg class="frog-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline :points="routePoints" />
      </svg>

      <span
        v-for="(step, index) in stepPositions"
        :key="index"
        class="lily-pad"
        :class="{ 'is-done': index < currentRound, 'is-current': index === currentRound }"
        :style="{ left: `${step.x}%`, top: `${step.y}%` }"
        aria-hidden="true"
      >
        <span class="lily-vein" />
        <span class="lily-number">{{ index + 1 }}</span>
      </span>

      <span
        v-if="feedbackState === 'correct'"
        class="pond-splash"
        aria-hidden="true"
        :style="{ left: `${frogPosition.x}%`, top: `${frogPosition.y}%` }"
      >
        <span
          v-for="(drop, index) in SPLASHES"
          :key="index"
          class="splash-drop"
          :style="{
            '--sx': `${drop.x}px`,
            '--sy': `${drop.y}px`,
            '--ssize': `${drop.size}px`,
            '--sdelay': `${drop.delay}ms`,
          }"
        />
      </span>

      <div class="frog" :style="frogStyle" aria-hidden="true">
        <span class="frog-hop">🐸</span>
      </div>

      <span class="shore-label shore-start" aria-hidden="true" :style="startFlagStyle">🌱</span>
      <span class="shore-label shore-finish" aria-hidden="true" :style="finishFlagStyle">🚩</span>
    </div>
  </div>
</template>

<style scoped>
.frog-scene {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 700px;
  margin: 0 auto;
  padding: 10px 14px 12px;
  overflow: visible;
  border-radius: 26px;
  background: linear-gradient(180deg, #d6f1ff 0%, #e8f9ed 44%, #7acadb 45%, #2994bb 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.72),
    0 18px 38px rgba(31, 112, 139, 0.2);
}

.sky-sun {
  position: absolute;
  z-index: -1;
  top: -40px;
  right: 8%;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.98) 0 20%, rgba(255, 227, 126, 0.83) 44%, transparent 72%);
  filter: blur(1px);
  pointer-events: none;
}

.sky-cloud {
  position: absolute;
  z-index: -1;
  width: 82px;
  height: 20px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.58);
  animation: cloud-drift 11s ease-in-out infinite alternate;
  pointer-events: none;
}

.sky-cloud::before,
.sky-cloud::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: inherit;
}

.sky-cloud::before { width: 32px; height: 32px; top: -15px; left: 13px; }
.sky-cloud::after { width: 24px; height: 24px; top: -10px; right: 14px; }
.cloud-one { left: 8%; top: 40px; }
.cloud-two { right: 26%; top: 58px; width: 56px; opacity: 0.72; animation-delay: -5s; }

.frog-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 45px;
}

.frog-listener {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid rgba(40, 120, 132, 0.22);
  background: rgba(255, 255, 255, 0.78);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(30, 100, 115, 0.14);
  transition: transform 0.15s, background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.frog-listener:hover { transform: scale(1.08); background: #fff; }
.frog-listener:active { transform: scale(0.92); }

.frog-prompt { flex: 1; min-width: 0; cursor: pointer; }

.frog-rule {
  margin: 0;
  color: #295c63;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.3;
}

.frog-question {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 1px 0 0;
  color: #29524d;
  font-size: 0.78rem;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.frog-question b {
  color: #13594e;
  font-size: 1.5rem;
  line-height: 1;
  text-shadow: 0 2px 0 rgba(255, 255, 255, 0.75);
}

.frog-question span { overflow: hidden; text-overflow: ellipsis; }

.frog-progress {
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.66);
  color: #207583;
  font-size: 0.68rem;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.65);
}

.pond {
  position: relative;
  z-index: 1;
  width: 100%;
  height: clamp(122px, 20vh, 180px);
  margin-top: 1px;
  border-radius: 18px;
  overflow: visible;
  background:
    radial-gradient(ellipse at 15% 78%, rgba(255, 255, 255, 0.16), transparent 24%),
    radial-gradient(ellipse at 86% 25%, rgba(255, 255, 255, 0.15), transparent 22%),
    linear-gradient(180deg, rgba(125, 208, 222, 0.08) 0%, rgba(48, 155, 186, 0.7) 48%, rgba(18, 112, 154, 0.95) 100%);
}

.pond::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background:
    repeating-linear-gradient(169deg, transparent 0 21px, rgba(255, 255, 255, 0.12) 21px 23px, transparent 23px 43px);
  background-size: 180% 100%;
  animation: wave-drift 8s linear infinite;
  pointer-events: none;
}

.pond::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 237, 166, 0.2), transparent 27%);
  pointer-events: none;
}

.pond-glint {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 247, 201, 0.25);
  filter: blur(2px);
  pointer-events: none;
}

.glint-one { left: 24%; top: 52%; width: 80px; height: 14px; transform: rotate(-8deg); }
.glint-two { right: 14%; top: 68%; width: 56px; height: 11px; transform: rotate(7deg); }

.frog-route {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.frog-route polyline {
  fill: none;
  stroke: rgba(251, 254, 225, 0.55);
  stroke-width: 0.8;
  stroke-dasharray: 2 2.2;
  vector-effect: non-scaling-stroke;
  animation: dash-drift 3.5s linear infinite;
}

.lily-pad {
  position: absolute;
  z-index: 2;
  display: grid;
  place-items: center;
  width: clamp(28px, 5.3vw, 44px);
  aspect-ratio: 1 / 0.64;
  border: 1px solid rgba(220, 255, 206, 0.73);
  border-radius: 50% 48% 51% 47%;
  background:
    radial-gradient(ellipse at 35% 28%, rgba(242, 255, 213, 0.8) 0 8%, transparent 24%),
    linear-gradient(150deg, #77d684 0%, #278b68 100%);
  box-shadow: 0 5px 8px rgba(8, 72, 79, 0.34), inset 0 -4px 6px rgba(13, 76, 58, 0.25);
  transform: translate(-50%, -50%) rotate(-3deg);
  opacity: 0.76;
  transition: transform 0.25s, opacity 0.25s, box-shadow 0.25s;
}

.lily-pad::before {
  content: '';
  position: absolute;
  right: 13%;
  top: 18%;
  width: 37%;
  height: 40%;
  background: rgba(25, 119, 107, 0.55);
  clip-path: polygon(100% 50%, 37% 0%, 0% 50%, 37% 100%);
  transform: rotate(24deg);
}

.lily-pad.is-done { opacity: 0.95; filter: saturate(1.2); }
.lily-pad.is-current { opacity: 1; box-shadow: 0 0 0 2px rgba(255, 246, 171, 0.85), 0 0 20px rgba(255, 243, 166, 0.55), 0 7px 10px rgba(7, 65, 79, 0.36); }

.lily-number {
  position: relative;
  z-index: 1;
  color: rgba(236, 255, 221, 0.92);
  font-size: 0.62rem;
  font-weight: 800;
  text-shadow: 0 1px 2px rgba(0, 66, 58, 0.55);
}

.lily-vein {
  position: absolute;
  inset: 50% 8% auto 10%;
  height: 1px;
  background: rgba(216, 255, 211, 0.23);
  transform: rotate(-9deg);
}

.frog {
  position: absolute;
  z-index: 5;
  transform: translate(-50%, -100%);
  transition: left 0.56s cubic-bezier(0.34, 1.42, 0.64, 1), top 0.56s cubic-bezier(0.34, 1.42, 0.64, 1);
  pointer-events: none;
}

.frog-hop {
  display: block;
  font-size: clamp(24px, 6.2vw, 38px);
  line-height: 1;
  filter: drop-shadow(0 5px 4px rgba(0, 70, 83, 0.38));
  animation: frog-idle 1.85s ease-in-out infinite;
  transform-origin: 50% 90%;
}

.is-correct .frog-hop { animation: frog-cheer 0.55s cubic-bezier(0.34, 1.56, 0.64, 1); }
.is-wrong .frog-hop { animation: frog-wrong 0.42s ease-in-out; }
.is-wrong .frog { filter: saturate(0.7); }

.pond-splash {
  position: absolute;
  z-index: 4;
  width: 0;
  height: 0;
  pointer-events: none;
}

.pond-splash::before {
  content: '';
  position: absolute;
  left: -28px;
  top: 0;
  width: 56px;
  height: 17px;
  border-radius: 50%;
  border: 2px solid rgba(224, 252, 255, 0.86);
  box-shadow: 0 0 10px rgba(163, 239, 247, 0.6);
  animation: splash-ring 0.64s ease-out forwards;
}

.splash-drop {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--ssize);
  height: var(--ssize);
  border-radius: 50%;
  background: linear-gradient(135deg, #e7fbff, #8ce0ea 58%, #4bbece);
  box-shadow: 0 0 5px rgba(180, 243, 248, 0.55);
  animation: splash-out 0.67s cubic-bezier(0.16, 0.72, 0.3, 1) var(--sdelay) forwards;
}

.shore-label {
  position: absolute;
  z-index: 3;
  font-size: 0.85rem;
  opacity: 0.76;
  pointer-events: none;
}

.shore-start { transform: translate(-125%, -65%); }
.shore-finish { transform: translate(75%, 5%); }

@keyframes cloud-drift {
  from { transform: translateX(-8px); }
  to { transform: translateX(12px); }
}

@keyframes wave-drift {
  from { background-position: 0 0; }
  to { background-position: -180% 0; }
}

@keyframes dash-drift {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -12; }
}

@keyframes frog-idle {
  0%, 100% { transform: translateY(0) scaleY(1); }
  50% { transform: translateY(-3px) scaleY(1.03); }
}

@keyframes frog-cheer {
  0% { transform: translateY(0) scale(1, 1); }
  30% { transform: translateY(-1px) scale(1.18, 0.84); }
  60% { transform: translateY(-7px) scale(0.94, 1.1) rotate(-4deg); }
  100% { transform: translateY(0) scale(1, 1) rotate(0); }
}

@keyframes frog-wrong {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-12deg); }
  60% { transform: rotate(11deg); }
}

@keyframes splash-out {
  0% { opacity: 0; transform: translate(0, 0) scale(0.35); }
  8% { opacity: 1; }
  42% { opacity: 1; transform: translate(var(--sx), var(--sy)) scale(1.15); }
  100% { opacity: 0; transform: translate(var(--sx), var(--sy)) scale(0.3); }
}

@keyframes splash-ring {
  0% { opacity: 0.9; transform: scale(0.35); }
  100% { opacity: 0; transform: scale(2.1); }
}

@media (max-width: 420px) {
  .frog-scene { padding: 8px 9px 10px; border-radius: 20px; }
  .frog-header { gap: 6px; min-height: 38px; }
  .frog-listener { width: 32px; height: 32px; }
  .frog-rule { font-size: 0.62rem; }
  .frog-question { font-size: 0.68rem; gap: 5px; }
  .frog-question b { font-size: 1.36rem; }
  .frog-progress { font-size: 0.6rem; padding: 3px 6px; }
}

@media (max-height: 600px) {
  .frog-header { min-height: 34px; }
  .frog-listener { width: 30px; height: 30px; }
  .frog-rule { font-size: 0.63rem; }
  .frog-question b { font-size: 1.25rem; }
  .pond { height: 118px; }
}

@media (max-height: 500px) {
  .frog-scene { padding: 4px 8px; }
  .frog-header { min-height: 30px; gap: 6px; }
  .frog-listener { width: 26px; height: 26px; font-size: 0.9rem; }
  .frog-rule { font-size: 0.58rem; }
  .frog-question { margin-top: 0; font-size: 0.68rem; }
  .frog-question b { font-size: 1.1rem; }
  .frog-question span { display: none; }
  .frog-progress { font-size: 0.58rem; padding: 3px 6px; }
  .pond { height: 78px; }
  .lily-pad { width: 24px; }
  .lily-number { font-size: 0.5rem; }
  .frog-hop { font-size: 22px; }
  .shore-label { font-size: 0.65rem; }
}

@media (prefers-reduced-motion: reduce) {
  .sky-cloud,
  .pond::before,
  .frog-route polyline,
  .frog-hop,
  .splash-drop,
  .pond-splash::before {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .frog { transition: none; }
  .splash-drop, .pond-splash::before { display: none; }
}
</style>
