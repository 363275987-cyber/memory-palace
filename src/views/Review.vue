<template>
  <div class="min-h-screen bg-palace-warm p-4">
    <div class="sticky top-0 bg-palace-warm/90 backdrop-blur-sm z-10 py-3 flex items-center gap-3">
      <button @click="$router.push('/')" class="text-2xl">←</button>
      <h1 class="font-bold text-lg">📚 复习计划</h1>
    </div>

    <!-- Due Reviews -->
    <div v-if="store.dueReviews.length" class="mt-4">
      <h2 class="text-lg font-bold text-palace-orange mb-3">🔔 今天要复习</h2>
      <div v-for="p in store.dueReviews" :key="p.id"
        @click="$router.push('/walk/' + p.id)"
        class="bg-white rounded-2xl p-4 mb-3 shadow-sm border-2 border-palace-orange cursor-pointer active:scale-[0.98] transition-transform">
        <div class="font-bold text-lg">{{ p.name }}</div>
        <div class="flex items-center gap-3 mt-2 text-sm text-gray-500">
          <span>{{ p.sentences.length }}句话</span>
          <span>·</span>
          <span>已复习{{ p.repetitions }}次</span>
          <span>·</span>
          <span>间隔{{ p.interval }}天</span>
        </div>
      </div>
    </div>

    <!-- All Palaces Review Status -->
    <div v-if="reviewablePalaces.length" class="mt-6">
      <h2 class="text-lg font-bold text-gray-700 mb-3">🏰 全部宫殿</h2>
      <div v-for="p in reviewablePalaces" :key="p.id"
        @click="$router.push('/walk/' + p.id)"
        class="bg-white rounded-2xl p-4 mb-3 shadow-sm cursor-pointer active:scale-[0.98] transition-transform">
        <div class="flex justify-between items-center">
          <div>
            <div class="font-bold">{{ p.name }}</div>
            <div class="text-sm text-gray-500 mt-1">
              下次复习：{{ formatNext(p.nextReviewAt) }}
            </div>
          </div>
          <div class="text-2xl">{{ p.status === 'mastered' ? '🏆' : '🧠' }}</div>
        </div>
        <!-- Progress bar -->
        <div class="mt-2 bg-gray-100 rounded-full h-2">
          <div class="bg-palace-green rounded-full h-2 transition-all"
            :style="{ width: Math.min(p.repetitions / 5 * 100, 100) + '%' }"></div>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-if="!store.palaces.length" class="text-center mt-12 text-gray-400">
      <div class="text-6xl mb-4">📚</div>
      <p>还没有宫殿</p>
      <button @click="$router.push('/')"
        class="mt-4 bg-palace-green text-white font-bold px-6 py-3 rounded-2xl">
        去创建
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePalaceStore } from '../stores/palace'

const store = usePalaceStore()

const reviewablePalaces = computed(() =>
  store.palaces.filter(p => p.status !== 'encoding')
)

function formatNext(timestamp) {
  if (!timestamp) return '未设定'
  const diff = timestamp - Date.now()
  if (diff <= 0) return '现在！'
  const days = Math.ceil(diff / 86400000)
  if (days === 1) return '明天'
  return `${days}天后`
}
</script>
