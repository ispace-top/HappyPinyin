<script setup lang="ts">
import { ref, watch } from 'vue'

type BurstShape = 'drop' | 'spark' | 'ribbon' | 'seed'

interface BurstParticle {
  id: number
  shape: BurstShape
  x: number
  y: number
  midX: number
  midY: number
  size: number
  color: string
  rotation: number
  delay: number
  duration: number
}

const props = withDefaults(defineProps<{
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

const burstParticles = ref<BurstParticle[]>([])
let particleId = 0

const FRAGMENT_COLORS = ['#FF5D5D', '#FF8B6B', '#F43F5E', '#FFC857', '#FFE9A8', '#F97316', '#FFF4D8', '#7EC8A0', '#B9E4C9']

function makeBurstParticles() {
  const particles: BurstParticle[] = []
  const count = 36
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996 + (Math.random() - 0.5) * 0.35
    const distance = 38 + Math.random() * 82
    const x = Math.cos(angle) * distance
    const y = Math.sin(angle) * distance - 10
    const shape: BurstShape = i % 9 === 0 ? 'ribbon' : i % 4 === 0 ? 'spark' : i % 7 === 0 ? 'seed' : 'drop'

    particles.push({
      id: particleId++,
      shape,
      x,
      y,
      midX: x * 0.68,
      midY: y * 0.68 - 22 - Math.random() * 18,
      size: shape === 'spark' ? 12 + Math.random() * 12 : shape === 'ribbon' ? 9 + Math.random() * 10 : 5 + Math.random() * 9,
      color: FRAGMENT_COLORS[Math.floor(Math.random() * FRAGMENT_COLORS.length)]!,
      rotation: (Math.random() - 0.5) * 420,
      delay: Math.random() * 90,
      duration: 620 + Math.random() * 420,
    })
  }
  burstParticles.value = particles
}

watch(() => props.feedbackState, (state) => {
  if (state === 'correct') {
    makeBurstParticles()
  } else {
    burstParticles.value = []
  }
})
</script>

<template>
  <div class="char-object" :class="`feedback-${feedbackState}`" @click="$emit('replay')">
    <div class="apple-stage">
      <span class="apple-halo" aria-hidden="true" />
      <div class="object-body">
        <span class="object-glint" aria-hidden="true" />
        <span class="object-emoji" aria-hidden="true">🍎</span>
        <span class="object-char">{{ character }}</span>
      </div>

      <template v-if="feedbackState === 'correct'">
        <span class="blast-ring blast-ring-one" aria-hidden="true" />
        <span class="blast-ring blast-ring-two" aria-hidden="true" />
        <span class="blast-flash" aria-hidden="true" />
        <span
          v-for="p in burstParticles"
          :key="p.id"
          class="burst-particle"
          :class="`shape-${p.shape}`"
          aria-hidden="true"
          :style="{
            '--dx': `${p.x}px`,
            '--dy': `${p.y}px`,
            '--mx': `${p.midX}px`,
            '--my': `${p.midY}px`,
            '--size': `${p.size}px`,
            '--color': p.color,
            '--rot': `${p.rotation}deg`,
            '--rot-mid': `${p.rotation * 0.45}deg`,
            '--delay': `${p.delay}ms`,
            '--dur': `${p.duration}ms`,
          }"
        />
        <span v-if="points > 0" class="score-pop" aria-hidden="true">+{{ points }}</span>
      </template>
    </div>
    <button class="object-speaker" type="button" @click.stop="$emit('replay')" aria-label="重听发音">
      🔊
    </button>
    <span v-if="words" class="object-words">{{ words }}</span>
  </div>
</template>

<style scoped>
.char-object {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.apple-stage {
  position: relative;
  display: grid;
  place-items: center;
}

.apple-halo {
  position: absolute;
  inset: -28%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 193, 112, 0.45) 0%, rgba(255, 160, 100, 0.12) 48%, transparent 72%);
  filter: blur(6px);
  animation: halo-breathe 3.2s ease-in-out infinite;
  pointer-events: none;
}

.object-body {
  position: relative;
  z-index: 1;
  width: 104px;
  height: 104px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 48% 48% 47% 47% / 52% 52% 48% 48%;
  background:
    radial-gradient(circle at 29% 22%, rgba(255, 255, 255, 0.86) 0 6%, rgba(255, 255, 255, 0.2) 15%, transparent 31%),
    radial-gradient(circle at 74% 83%, rgba(115, 0, 30, 0.5) 0%, transparent 48%),
    linear-gradient(145deg, #ff8174 0%, #ef3e55 43%, #bf1e45 100%);
  box-shadow:
    inset -14px -16px 24px rgba(80, 0, 27, 0.3),
    inset 8px 11px 14px rgba(255, 255, 255, 0.18),
    0 17px 30px rgba(131, 29, 43, 0.26),
    0 0 0 7px rgba(255, 255, 255, 0.38);
  animation: apple-float 3.4s ease-in-out infinite;
  transition: background 0.2s, box-shadow 0.2s;
  will-change: transform;
}

/* Stem */
.object-body::before {
  content: '';
  position: absolute;
  top: -11px;
  left: 50%;
  transform: translateX(-50%) rotate(5deg);
  width: 7px;
  height: 23px;
  background: linear-gradient(90deg, #8a5b2e, #c58741 60%, #6d4424);
  border-radius: 4px 4px 2px 2px;
  box-shadow: 1px 1px 2px rgba(70, 30, 0, 0.2);
}

/* Leaf */
.object-body::after {
  content: '';
  position: absolute;
  top: -12px;
  left: calc(50% + 4px);
  width: 27px;
  height: 16px;
  background: linear-gradient(135deg, #8fda95, #3d9956);
  border-radius: 2% 100% 2% 100%;
  transform: rotate(-28deg);
  box-shadow: 1px 2px 4px rgba(23, 78, 35, 0.18);
}

.object-glint {
  position: absolute;
  top: 15%;
  left: 19%;
  width: 31%;
  height: 19%;
  border-radius: 50%;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.04));
  filter: blur(0.3px);
  transform: rotate(-26deg);
  pointer-events: none;
}

.object-emoji {
  position: absolute;
  z-index: -1;
  font-size: 2.3rem;
  opacity: 0.12;
  pointer-events: none;
}

.object-char {
  position: relative;
  z-index: 2;
  font-size: 2.55rem;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 3px 0 rgba(105, 0, 26, 0.24), 0 7px 12px rgba(64, 0, 20, 0.25);
  line-height: 1;
  letter-spacing: 0.02em;
}

.object-speaker {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid rgba(255, 140, 66, 0.25);
  background: rgba(255, 255, 255, 0.92);
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 3px 10px rgba(123, 47, 22, 0.12);
}

.object-speaker:hover {
  background: #fff;
  border-color: rgba(255, 140, 66, 0.5);
  transform: scale(1.1);
}

.object-speaker:active {
  transform: scale(0.9);
}

.object-words {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-secondary, #777);
  text-align: center;
  line-height: 1.3;
  max-width: 180px;
}

/* ---------- 击中反馈：光环、碎片、火花、飘分 ---------- */
.feedback-correct .object-body {
  animation: apple-shatter 0.95s cubic-bezier(0.22, 1.4, 0.36, 1) forwards;
}

.feedback-correct .apple-halo {
  animation: halo-burst 0.85s ease-out forwards;
}

.feedback-wrong .object-body {
  animation: shake 0.5s ease-in-out;
  box-shadow:
    inset -14px -16px 24px rgba(80, 0, 27, 0.3),
    0 17px 30px rgba(131, 29, 43, 0.26),
    0 0 0 7px rgba(255, 111, 111, 0.3);
}

.feedback-wrong .object-char {
  animation: char-wobble 0.5s ease-in-out;
}

.blast-ring,
.blast-flash,
.burst-particle,
.score-pop {
  position: absolute;
  top: 50%;
  left: 50%;
  pointer-events: none;
}

.blast-ring {
  width: 92px;
  height: 92px;
  margin: -46px 0 0 -46px;
  border-radius: 50%;
  border: 3px solid rgba(255, 214, 107, 0.9);
  box-shadow: 0 0 18px rgba(255, 166, 87, 0.65), inset 0 0 12px rgba(255, 255, 255, 0.32);
  animation: ring-burst 0.78s cubic-bezier(0.16, 0.72, 0.34, 1) forwards;
}

.blast-ring-two {
  width: 64px;
  height: 64px;
  margin: -32px 0 0 -32px;
  border-color: rgba(255, 255, 255, 0.85);
  animation-delay: 0.07s;
}

.blast-flash {
  width: 138px;
  height: 138px;
  margin: -69px 0 0 -69px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 231, 0.98) 0%, rgba(255, 211, 111, 0.55) 33%, transparent 70%);
  animation: blast-flash 0.58s ease-out forwards;
  mix-blend-mode: screen;
}

.burst-particle {
  z-index: 4;
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
  background: var(--color);
  opacity: 0;
  animation: particle-burst var(--dur) cubic-bezier(0.15, 0.67, 0.29, 1) var(--delay) forwards;
  will-change: transform, opacity;
}

.burst-particle.shape-drop {
  border-radius: 56% 44% 54% 46% / 58% 46% 54% 42%;
  box-shadow: inset -2px -2px 3px rgba(71, 0, 19, 0.2), inset 1px 1px 2px rgba(255, 255, 255, 0.38);
}

.burst-particle.shape-spark {
  background: linear-gradient(135deg, #fff7c2, #ffc13b 55%, #ff8d43);
  clip-path: polygon(50% 0%, 61% 38%, 100% 50%, 61% 62%, 50% 100%, 39% 62%, 0% 50%, 39% 38%);
  border-radius: 0;
  filter: drop-shadow(0 0 5px rgba(255, 199, 71, 0.85));
}

.burst-particle.shape-ribbon {
  background: linear-gradient(90deg, var(--color), #ffe5a5 55%, var(--color));
  border-radius: 999px;
  transform-origin: center;
}

.burst-particle.shape-seed {
  border-radius: 70% 30% 65% 35% / 55% 50% 50% 45%;
  background: var(--color);
  box-shadow: inset 1px 1px 1px rgba(255, 255, 255, 0.55);
}

.score-pop {
  z-index: 8;
  transform: translate(-50%, -50%);
  color: #fff8ce;
  font-size: 2.25rem;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 0 #ef7e24, 0 0 16px rgba(255, 157, 66, 0.85), 0 9px 15px rgba(123, 40, 0, 0.24);
  animation: score-rise 0.95s cubic-bezier(0.16, 0.8, 0.3, 1) forwards;
}

@keyframes apple-float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-7px) rotate(2deg); }
}

@keyframes halo-breathe {
  0%, 100% { transform: scale(0.93); opacity: 0.65; }
  50% { transform: scale(1.07); opacity: 1; }
}

@keyframes halo-burst {
  0% { opacity: 1; transform: scale(1); }
  55% { opacity: 0.8; transform: scale(2.25); }
  100% { opacity: 0; transform: scale(2.8); }
}

@keyframes apple-shatter {
  0% { transform: scale(1) rotate(0); opacity: 1; }
  14% { transform: scale(1.22) rotate(-4deg); opacity: 1; filter: brightness(1.3); }
  29% { transform: scale(0.94) rotate(4deg); opacity: 1; filter: brightness(1.12); }
  48% { transform: scale(1.06) rotate(-1deg); opacity: 1; filter: brightness(1.05); }
  100% { transform: scale(0) rotate(21deg); opacity: 0; }
}

@keyframes ring-burst {
  0% { transform: scale(0.35); opacity: 1; }
  100% { transform: scale(2.8); opacity: 0; }
}

@keyframes blast-flash {
  0% { transform: scale(0.35); opacity: 0.95; }
  100% { transform: scale(1.65); opacity: 0; }
}

@keyframes particle-burst {
  0% { opacity: 0; transform: translate(0, 0) scale(0.35) rotate(0); }
  10% { opacity: 1; }
  58% {
    opacity: 1;
    transform: translate(var(--mx), var(--my)) scale(1) rotate(var(--rot-mid));
  }
  100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 46px)) scale(0.22) rotate(var(--rot)); }
}

@keyframes score-rise {
  0% { opacity: 0; transform: translate(-50%, -20%) scale(0.5); }
  18% { opacity: 1; transform: translate(-50%, -70%) scale(1.22); }
  55% { opacity: 1; transform: translate(-50%, -105%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -175%) scale(0.9); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-12px) rotate(-4deg); }
  30% { transform: translateX(12px) rotate(4deg); }
  45% { transform: translateX(-8px) rotate(-2deg); }
  60% { transform: translateX(8px) rotate(2deg); }
  75% { transform: translateX(-4px); }
  90% { transform: translateX(4px); }
}

@keyframes char-wobble {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-7deg); }
  65% { transform: rotate(6deg); }
}

@media (min-width: 768px) {
  .object-body { width: 128px; height: 128px; }
  .object-char { font-size: 3.1rem; }
  .object-emoji { font-size: 2.8rem; }
  .object-words { font-size: 0.86rem; max-width: 220px; }
}

@media (max-height: 600px) {
  .object-body { width: 90px; height: 90px; }
  .object-char { font-size: 2.2rem; }
  .object-speaker { width: 32px; height: 32px; font-size: 1.05rem; }
  .object-words { font-size: 0.72rem; }
}

@media (max-height: 500px) {
  .char-object { gap: 4px; }
  .object-body { width: 72px; height: 72px; }
  .object-char { font-size: 1.8rem; }
  .object-speaker { width: 26px; height: 26px; font-size: 0.9rem; }
  .object-words { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .object-body,
  .apple-halo,
  .blast-ring,
  .blast-flash,
  .burst-particle,
  .score-pop,
  .object-char {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .burst-particle { display: none; }
}
</style>
