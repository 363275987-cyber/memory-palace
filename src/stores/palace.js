import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePalaceStore = defineStore('palace', () => {
  const palaces = ref(JSON.parse(localStorage.getItem('palaces') || '[]'))

  const dueReviews = computed(() => {
    const now = Date.now()
    return palaces.value.filter(p => p.nextReviewAt && p.nextReviewAt <= now)
  })

  function save() {
    localStorage.setItem('palaces', JSON.stringify(palaces.value))
  }

  function createPalace(name, sentences) {
    const palace = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      sentences: sentences.map((text, i) => ({
        index: i,
        text,
        encoded: false,
        image: '',
        letterHint: '',
        targetWord: '',
      })),
      anchors: [],
      createdAt: Date.now(),
      status: 'encoding', // encoding | reviewing | mastered
      repetitions: 0,
      interval: 1,
      easeFactor: 2.5,
      lastReviewAt: null,
      nextReviewAt: null,
    }
    palaces.value.push(palace)
    save()
    return palace
  }

  function getPalace(id) {
    return palaces.value.find(p => p.id === id)
  }

  function updateEncoding(id, sentenceIndex, data) {
    const palace = getPalace(id)
    if (!palace) return
    Object.assign(palace.sentences[sentenceIndex], data, { encoded: true })
    save()
  }

  function setAnchors(id, anchors) {
    const palace = getPalace(id)
    if (!palace) return
    palace.anchors = anchors
    save()
  }

  function completeEncoding(id) {
    const palace = getPalace(id)
    if (!palace) return
    palace.status = 'reviewing'
    palace.nextReviewAt = Date.now()
    save()
  }

  function reviewPalace(id, quality) {
    const palace = getPalace(id)
    if (!palace) return
    // quality: 0=forgot, 1=hesitated, 2=instant
    if (quality === 0) {
      palace.interval = 1
      palace.repetitions = 0
      palace.easeFactor = Math.max(1.3, palace.easeFactor - 0.2)
    } else {
      palace.repetitions++
      if (palace.repetitions === 1) palace.interval = 1
      else if (palace.repetitions === 2) palace.interval = 3
      else palace.interval = Math.round(palace.interval * palace.easeFactor)
      
      palace.easeFactor = quality === 2
        ? palace.easeFactor + 0.15
        : palace.easeFactor - 0.15
      palace.easeFactor = Math.max(1.3, palace.easeFactor)
    }
    palace.lastReviewAt = Date.now()
    palace.nextReviewAt = Date.now() + palace.interval * 86400000
    if (palace.repetitions >= 5) palace.status = 'mastered'
    save()
  }

  function deletePalace(id) {
    palaces.value = palaces.value.filter(p => p.id !== id)
    save()
  }

  return {
    palaces, dueReviews,
    createPalace, getPalace, updateEncoding, setAnchors,
    completeEncoding, reviewPalace, deletePalace, save,
  }
})
