<script setup>
import { onMounted, ref } from 'vue'

const state = ref('pending')
const messages = {
  pending: 'Se verifică conexiunea…',
  success: 'Conexiunea funcționează.',
  failure: 'Conexiunea nu a putut fi verificată.',
}

async function checkConnection() {
  state.value = 'pending'
  try {
    const response = await globalThis.fetch('/api/health')
    const body = response.ok && response.status === 200 ? await response.json() : null
    state.value = body?.status === 'ok' && Object.keys(body).length === 1
      ? 'success' : 'failure'
  } catch {
    state.value = 'failure'
  }
}

function retry() {
  if (state.value === 'failure') checkConnection()
}

onMounted(checkConnection)
</script>

<template>
  <main>
    <nav aria-label="Navigare principală">
      <RouterLink to="/">Acasă</RouterLink>
      <RouterLink to="/despre">Despre</RouterLink>
    </nav>
    <RouterView />
    <p role="status" :class="state">{{ messages[state] }}</p>
    <button v-if="state === 'failure'" type="button" @click="retry">Reîncearcă</button>
  </main>
</template>

<style>
body {
  margin: 0;
  background: #f2f6f7;
  color: #172f42;
  font: 1.125rem/1.5 system-ui, sans-serif;
}

main {
  max-width: 26rem;
  margin: 15vh auto 0;
  padding: clamp(1.25rem, 6vw, 2.5rem);
  background: white;
  border-top: 4px solid #08786d;
  border-radius: 0.75rem;
  box-shadow: 0 8px 32px #172f4210;
  overflow-wrap: anywhere;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  margin-bottom: 1.5rem;
}

a { color: #08675a; text-underline-offset: 0.3em; }
nav a { text-decoration: none; }
nav a:hover { text-decoration: underline; }
nav a[aria-current="page"] {
  font-weight: 700;
  text-decoration: underline 0.15em;
}

[role="status"] {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #dce6e8;
  font-size: 1rem;
}

h1 { margin: 0; letter-spacing: -0.04em; }
p { margin: 0.75rem 0 0; }
.success { color: #08675a; }
.failure { color: #982c24; }

button {
  margin-top: 1.25rem;
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 0.5rem;
  background: #08675a;
  color: white;
  font: inherit;
  cursor: pointer;
}

button:hover { background: #064e45; }
a:focus-visible,
button:focus-visible { outline: 3px solid #174b93; outline-offset: 3px; }
</style>
