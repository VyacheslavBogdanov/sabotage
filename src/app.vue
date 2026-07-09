<script setup lang="ts">
import HelloWorld from './components/HelloWorld.vue'
import TheWelcome from './components/TheWelcome.vue'

// Через Nuxt/Vite dev-proxy (см. nuxt.config.ts): /api/* -> http://192.168.0.107:5522/*
const PREDICT_URL = '/api/predict'

// 1x1 px JPEG в base64 — заглушка вместо реального кадра
const SAMPLE_IMAGE_BASE64 =
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwA//9k='

interface PredictResponse {
  requestId: string
  result: number
  switch_detected: number
  details: string
}

async function checkPredict(imageBase64: string = SAMPLE_IMAGE_BASE64) {
  const body = {
    threshold: {
      lagSeconds: 5,
      blur: 21,
      dilateIterations: 1,
      binaryThreshold: 25,
      fracThr: 0.15,
      edgesThr: 0.01,
      absVarThr: 200,
      reduceVarThr: 0.5,
      minVar: 10,
      maxVarReduce: 0.9,
      switchCorrelationThr: 0.6,
    },
    requestId: crypto.randomUUID(),
    sourceId: 'cdacd086-a38b-466d-9aa9-daa57a6bb520',
    image: imageBase64,
  }

  console.log('[predict] request →', body)

  try {
    const response = await fetch(PREDICT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      console.error('[predict] HTTP error:', response.status, response.statusText)
      return
    }

    const data: PredictResponse = await response.json()
    console.log('[predict] response ←', data)
    return data
  } catch (error) {
    console.error('[predict] request failed:', error)
  }
}
</script>

<template>
  <header>
    <img alt="Vue logo" class="logo" src="./assets/logo.svg" width="125" height="125" />

    <div class="wrapper">
      <HelloWorld msg="You did it!" />
      <button type="button" @click="checkPredict()">Проверить /predict (см. консоль)</button>
    </div>
  </header>

  <main>
    <TheWelcome />
  </main>
</template>

<style scoped>
header {
  line-height: 1.5;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
