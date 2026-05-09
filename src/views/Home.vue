<template>
  <div class="min-h-screen bg-palace-warm p-4 pb-24">
    <!-- Header -->
    <div class="text-center pt-6 pb-8">
      <h1 class="text-3xl font-bold text-palace-green">🏛️ 记忆宫殿</h1>
      <p class="text-gray-500 mt-2">把文字变成画面，走一遍就记住</p>
    </div>

    <!-- New Palace Button -->
    <button @click="showNew = true"
      class="w-full bg-palace-green text-white text-xl font-bold py-5 rounded-2xl shadow-lg active:scale-95 transition-transform">
      ✨ 新建宫殿
    </button>

    <!-- Due Reviews -->
    <div v-if="store.dueReviews.length" class="mt-6">
      <h2 class="text-lg font-bold text-palace-orange mb-3">🔔 待复习 ({{ store.dueReviews.length }})</h2>
      <div v-for="p in store.dueReviews" :key="p.id"
        @click="$router.push('/walk/' + p.id)"
        class="bg-white rounded-2xl p-4 mb-3 shadow-sm border-2 border-palace-orange cursor-pointer active:scale-[0.98] transition-transform">
        <div class="font-bold text-lg">{{ p.name }}</div>
        <div class="text-sm text-gray-500 mt-1">{{ p.sentences.length }}句话 · 复习间隔{{ p.interval }}天</div>
      </div>
    </div>

    <!-- Palace List -->
    <div v-if="store.palaces.length" class="mt-6">
      <h2 class="text-lg font-bold text-gray-700 mb-3">🏰 我的宫殿</h2>
      <div v-for="p in [...store.palaces].reverse()" :key="p.id"
        @click="goTo(p)"
        class="bg-white rounded-2xl p-4 mb-3 shadow-sm cursor-pointer active:scale-[0.98] transition-transform">
        <div class="flex justify-between items-center">
          <div>
            <div class="font-bold text-lg">{{ p.name }}</div>
            <div class="text-sm text-gray-500 mt-1">
              {{ p.sentences.length }}句话 · 
              {{ p.sentences.filter(s => s.encoded).length }}/{{ p.sentences.length }}已编码
            </div>
          </div>
          <div class="text-2xl">
            {{ p.status === 'encoding' ? '✏️' : p.status === 'reviewing' ? '🧠' : '🏆' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!store.palaces.length" class="text-center mt-12 text-gray-400">
      <div class="text-6xl mb-4">🏰</div>
      <p>还没有宫殿</p>
      <p class="text-sm mt-1">点击上方按钮创建第一个</p>
    </div>

    <!-- New Palace Modal -->
    <div v-if="showNew" class="fixed inset-0 bg-black/50 flex items-end justify-center z-50" @click.self="showNew = false">
      <div class="bg-white rounded-t-3xl w-full max-w-lg p-6 animate-slide-up">
        <h2 class="text-xl font-bold mb-4">✨ 新建宫殿</h2>
        <input v-model="palaceName" placeholder="宫殿名称（如：Unit 3 小明的家）"
          class="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-palace-green focus:outline-none mb-4" />
        <textarea v-model="sentencesText" rows="6" placeholder="每行一句话，例如：&#10;Jimmy's father gives him a black stone.&#10;This stone can help you, Jimmy. Try it, he says.&#10;Jimmy puts the stone near the nails."
          class="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-palace-green focus:outline-none mb-4 resize-none" />
        <button @click="createPalace"
          :disabled="!palaceName || !sentencesText.trim()"
          class="w-full bg-palace-green text-white text-xl font-bold py-4 rounded-2xl disabled:opacity-40 active:scale-95 transition-transform">
          开始编码 🚀
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePalaceStore } from '../stores/palace'

const router = useRouter()
const store = usePalaceStore()

const showNew = ref(false)
const palaceName = ref('')
const sentencesText = ref('')

function createPalace() {
  const sentences = sentencesText.value
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0)
  
  if (!sentences.length) return
  
  const palace = store.createPalace(palaceName.value, sentences)
  showNew.value = false
  palaceName.value = ''
  sentencesText.value = ''
  router.push('/encode/' + palace.id)
}

function goTo(p) {
  if (p.status === 'encoding') {
    router.push('/encode/' + p.id)
  } else {
    router.push('/walk/' + p.id)
  }
}
</script>

<style scoped>
.animate-slide-up {
  animation: slideUp 0.3s ease-out;
}
@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
</style>
