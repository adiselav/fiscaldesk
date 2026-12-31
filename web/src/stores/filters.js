import { defineStore } from 'pinia'
import { ref } from 'vue'

const localYear = () => new Date().getFullYear()

export const useFiltersStore = defineStore('filters', () => {
  const accountId = ref(null)
  const year = ref(localYear())

  function setAccountId(value) {
    if (value === null || (typeof value === 'string' && value.trim().length > 0)) {
      accountId.value = value
    }
  }

  function setYear(value) {
    if (Number.isInteger(value) && value >= 1000 && value <= 9999) {
      year.value = value
    }
  }

  function reset() {
    accountId.value = null
    year.value = localYear()
  }

  return { accountId, year, setAccountId, setYear, reset }
})
