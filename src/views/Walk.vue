<template>
  <div class="min-h-screen bg-palace-warm">
    <!-- Header -->
    <div class="sticky top-0 bg-palace-warm/90 backdrop-blur-sm z-10 px-4 py-3 flex items-center gap-3">
      <button @click="$router.push('/')" class="text-2xl">←</button>
      <h1 class="font-bold text-lg truncate">{{ palace?.name }}</h1>
      <span class="ml-auto text-sm" :class="recallMode ? 'text-palace-orange font-bold' : 'text-gray-400'">
        {{ recallMode ? '🧠 回忆模式' : '👀 看画面' }}
      </span>
    </div>

    <div v-if="palace" class="p-4">
      <!-- Mode Toggle -->
      <div class="flex bg-white rounded-2xl p-1 mb-4 shadow-sm">
        <button @click="recallMode = false"
          :class="['flex-1 py-3 rounded-xl font-bold text-sm transition-all', !recallMode ? 'bg-palace-green text-white' : 'text-gray-400']">
          👀 看画面
        </button>
        <button @click="recallMode = true"
          :class="['flex-1 py-3 rounded-xl font-bold text-sm transition-all', recallMode ? 'bg-palace-orange text-white' : 'text-gray-400']">
          🧠 回忆
        </button>
      </div>

      <!-- Anchor Track (horizontal) -->
      <div class="overflow-x-auto pb-2 mb-4">
        <div class="flex gap-2 min-w-max">
          <div v-for="(s, i) in palace.sentences" :key="i"
            @click="currentIdx = i"
            :class="[
              'w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold cursor-pointer transition-all shrink-0',
              i === currentIdx ? 'bg-palace-purple text-white scale-110 shadow-lg' : 
              s.encoded ? 'bg-palace-purple/20 text-palace-purple' : 'bg-gray-100 text-gray-400'
            ]">
            {{ i + 1 }}
          </div>
        </div>
      </div>

      <!-- Current Anchor Card -->
      <div v-if="current.encoded" class="space-y-4">
        <!-- Image Area -->
        <div class="bg-white rounded-2xl p-6 shadow-sm min-h-[200px] flex flex-col items-center justify-center">
          <div v-if="!recallMode" class="text-center">
            <div class="text-4xl mb-3 bounce-in" :key="currentIdx">
              {{ getEmoji(current.letterHint) }}
            </div>
            <div class="text-xl leading-relaxed font-bold">{{ current.image }}</div>
            <div v-if="current.letterHint" class="mt-2 text-palace-purple font-bold">
              💡 {{ current.letterHint }}
            </div>
          </div>
          <div v-else class="text-center">
            <div v-if="!showAnswer" class="space-y-4">
              <div class="text-6xl">🤔</div>
              <p class="text-gray-400">看画面，回忆这句话</p>
              <button @click="showAnswer = true"
                class="bg-palace-orange text-white font-bold px-8 py-3 rounded-2xl active:scale-95 transition-transform">
                看答案
              </button>
            </div>
            <div v-else class="bounce-in">
              <div class="text-xl leading-relaxed font-bold mb-3">{{ current.text }}</div>
              <div class="text-sm text-gray-400 mb-4">{{ current.image }}</div>
              <!-- Quality Rating -->
              <div class="flex gap-2 justify-center">
                <button @click="rate(0)"
                  class="bg-red-100 text-red-500 font-bold px-4 py-3 rounded-xl active:scale-95 transition-transform">
                  😵 忘了
                </button>
                <button @click="rate(1)"
                  class="bg-yellow-100 text-yellow-600 font-bold px-4 py-3 rounded-xl active:scale-95 transition-transform">
                  🤔 犹豫
                </button>
                <button @click="rate(2)"
                  class="bg-green-100 text-green-600 font-bold px-4 py-3 rounded-xl active:scale-95 transition-transform">
                  ⚡ 秒答
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Position Indicator -->
        <div class="text-center text-sm text-gray-400">
          🏰 锚点 {{ currentIdx + 1 }} / {{ palace.sentences.length }}
        </div>
      </div>

      <!-- Not encoded yet -->
      <div v-else class="text-center py-12 text-gray-400">
        <div class="text-6xl mb-4">✏️</div>
        <p>这句话还没编码</p>
        <button @click="$router.push('/encode/' + palace.id)"
          class="mt-4 bg-palace-green text-white font-bold px-6 py-3 rounded-2xl">
          去编码
        </button>
      </div>

      <!-- Navigation -->
      <div class="flex gap-3 mt-4">
        <button v-if="currentIdx > 0" @click="currentIdx--; showAnswer = false"
          class="flex-1 bg-gray-100 text-gray-600 font-bold py-4 rounded-2xl active:scale-95 transition-transform">
          ← 上一个
        </button>
        <button v-if="currentIdx < palace.sentences.length - 1" @click="currentIdx++; showAnswer = false"
          class="flex-1 bg-palace-purple text-white font-bold py-4 rounded-2xl active:scale-95 transition-transform">
          下一个 →
        </button>
        <button v-if="recallMode && currentIdx === palace.sentences.length - 1" @click="finishWalk"
          class="flex-1 bg-palace-green text-white font-bold py-4 rounded-2xl active:scale-95 transition-transform">
          🎉 完成！
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePalaceStore } from '../stores/palace'

const route = useRoute()
const router = useRouter()
const store = usePalaceStore()

const currentIdx = ref(0)
const recallMode = ref(false)
const showAnswer = ref(false)

const palace = computed(() => store.getPalace(route.params.id))
const current = computed(() => palace.value?.sentences?.[currentIdx.value] || {})

function getEmoji(hint) {
  if (!hint) return '📌'
  const h = hint.toLowerCase()
  if (h.includes('额头') || h.includes('f形')) return '👨‍🦲'
  if (h.includes('手') || h.includes('纹')) return '🤚'
  if (h.includes('椅')) return '🪑'
  if (h.includes('石头') || h.includes('石')) return '🪨'
  if (h.includes('脚') || h.includes('toe')) return '🦶'
  if (h.includes('羊') || h.includes('magic')) return '🐑'
  if (h.includes('蛇') || h.includes('弹簧')) return '🐍'
  if (h.includes('钉')) return '📌'
  if (h.includes('鼻')) return '👃'
  if (h.includes('扫') || h.includes('clean')) return '🧹'
  if (h.includes('嘴') || h.includes('河马')) return '🦛'
  if (h.includes('肚')) return '🫃'
  if (h.includes('秒') || h.includes('时钟')) return '⏱️'
  if (h.includes('食指') || h.includes('锤')) return '👆'
  return '📌'
}

function rate(quality) {
  showAnswer.value = false
  if (currentIdx.value < palace.value.sentences.length - 1) {
    currentIdx.value++
  }
}

function finishWalk() {
  // 计算平均质量（简化：完成就算通过）
  store.reviewPalace(palace.value.id, 1)
  router.push('/')
}
</script>
