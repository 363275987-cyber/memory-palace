<template>
  <div class="min-h-screen bg-palace-warm">
    <!-- Header -->
    <div class="sticky top-0 bg-palace-warm/90 backdrop-blur-sm z-10 px-4 py-3 flex items-center gap-3">
      <button @click="$router.push('/')" class="text-2xl">←</button>
      <h1 class="font-bold text-lg truncate">{{ palace?.name }}</h1>
      <span class="ml-auto text-sm text-gray-400">{{ currentIdx + 1 }}/{{ palace?.sentences?.length }}</span>
    </div>

    <div v-if="palace" class="p-4">
      <!-- Current Sentence -->
      <div class="bg-white rounded-2xl p-4 mb-4 shadow-sm">
        <div class="text-sm text-gray-400 mb-1">第{{ currentIdx + 1 }}句</div>
        <div class="text-xl font-bold leading-relaxed">{{ current.text }}</div>
      </div>

      <!-- AI Encoding Result -->
      <div v-if="encodings.length" class="mb-4">
        <div class="text-sm font-bold text-gray-500 mb-2">🧠 AI画面编码</div>
        <div class="space-y-2">
          <div v-for="(enc, i) in encodings" :key="i"
            class="bg-white rounded-xl p-3 shadow-sm border-l-4 border-palace-green">
            <div class="flex items-center gap-2 mb-1">
              <span class="bg-palace-green/10 text-palace-green px-2 py-0.5 rounded-lg text-sm font-bold">
                {{ enc.target_word }}
              </span>
              <span class="text-sm text-palace-purple font-bold">{{ enc.letter_hint }}</span>
            </div>
            <div class="text-lg">{{ enc.image }}</div>
          </div>
        </div>
        <!-- Scene Description -->
        <div class="mt-3 bg-palace-green/5 rounded-xl p-3">
          <div class="text-sm text-gray-400 mb-1">🎬 连贯画面</div>
          <div class="text-base leading-relaxed">{{ sceneDesc }}</div>
        </div>
      </div>

      <!-- Generate Button -->
      <button v-if="!encodings.length" @click="generate"
        class="w-full bg-palace-green text-white text-xl font-bold py-5 rounded-2xl shadow-lg active:scale-95 transition-transform">
        ✨ 生成画面编码
      </button>

      <!-- Sentence Progress Dots -->
      <div class="flex gap-2 justify-center mt-6 flex-wrap">
        <div v-for="(s, i) in palace.sentences" :key="i"
          @click="currentIdx = i"
          :class="[
            'w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold cursor-pointer transition-all',
            i === currentIdx ? 'bg-palace-green text-white scale-110' : 
            s.encoded ? 'bg-palace-green/20 text-palace-green' : 'bg-gray-100 text-gray-400'
          ]">
          {{ i + 1 }}
        </div>
      </div>

      <!-- Navigation -->
      <div class="flex gap-3 mt-6">
        <button v-if="currentIdx > 0" @click="prev"
          class="flex-1 bg-gray-100 text-gray-600 font-bold py-4 rounded-2xl active:scale-95 transition-transform">
          ← 上一句
        </button>
        <button v-if="currentIdx < palace.sentences.length - 1" @click="next"
          class="flex-1 bg-palace-green text-white font-bold py-4 rounded-2xl active:scale-95 transition-transform">
          下一句 →
        </button>
        <button v-else @click="finish"
          class="flex-1 bg-palace-orange text-white font-bold py-4 rounded-2xl active:scale-95 transition-transform">
          🏰 去走宫殿！
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePalaceStore } from '../stores/palace'
import { encodeSentences, generateSceneDescription } from '../services/encoder'

const route = useRoute()
const router = useRouter()
const store = usePalaceStore()

const currentIdx = ref(0)
const encodings = ref([])

const palace = computed(() => store.getPalace(route.params.id))
const current = computed(() => palace.value?.sentences?.[currentIdx.value] || {})

const sceneDesc = computed(() => generateSceneDescription(encodings.value))

// 切换句子时重新加载编码
watch(currentIdx, () => {
  loadEncoding()
})

watch(() => route.params.id, () => {
  currentIdx.value = 0
  loadEncoding()
}, { immediate: true })

function loadEncoding() {
  if (!palace.value) return
  const s = palace.value.sentences[currentIdx.value]
  if (s?.encoded && s?.image) {
    // 已编码的句子，从存储恢复
    encodings.value = [{
      original: s.text,
      target_word: s.targetWord,
      letter_hint: s.letterHint,
      image: s.image,
    }]
  } else {
    encodings.value = []
  }
}

function generate() {
  if (!current.value?.text) return
  const results = encodeSentences([current.value.text])
  encodings.value = results[0] || []
  
  // 保存编码结果
  if (encodings.value.length) {
    const mainEnc = encodings.value[0]
    store.updateEncoding(palace.value.id, currentIdx.value, {
      image: encodings.value.map(e => e.image).join('，'),
      letterHint: mainEnc.letter_hint,
      targetWord: mainEnc.target_word,
    })
  }
}

function prev() {
  currentIdx.value--
  encodings.value = []
  loadEncoding()
}

function next() {
  currentIdx.value++
  encodings.value = []
  loadEncoding()
}

function finish() {
  // 标记当前句为已编码（如果还没标）
  if (!current.value.encoded) generate()
  store.completeEncoding(palace.value.id)
  router.push('/walk/' + palace.value.id)
}
</script>
