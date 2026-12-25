import { reactive, computed } from 'vue'
import type { BuilderState, BuilderAction } from '@/types/pinyin'
import { getAvailableMedials, getAvailableFinals, getAvailableTones, getResultSyllable } from '@/utils/pinyinFilter'

const initialState: BuilderState = {
  step: 'initial',
  selectedInitial: null,
  selectedMedial: null,
  selectedFinal: null,
  selectedTone: null,
  medialChosen: false,
}

const stepOrder = ['initial', 'final', 'tone', 'result'] as const

export function useBuilder() {
  const state = reactive<BuilderState>({ ...initialState })

  function usableMedials(initial: string): Array<string | null> {
    return getAvailableMedials(initial).filter(medial =>
      getAvailableFinals(initial, medial).some(final =>
        getAvailableTones(initial, medial, final).length > 0
      )
    )
  }

  const availableMedials = computed(() => {
    if (!state.selectedInitial) return []
    return usableMedials(state.selectedInitial)
  })

  const availableFinals = computed(() => {
    if (!state.selectedInitial || !state.medialChosen) return []
    return getAvailableFinals(state.selectedInitial, state.selectedMedial).filter(final =>
      getAvailableTones(state.selectedInitial!, state.selectedMedial, final).length > 0
    )
  })

  const resultSyllable = computed(() => {
    if (!state.selectedInitial || !state.medialChosen || !state.selectedFinal || state.selectedTone === null) {
      return null
    }
    return getResultSyllable(
      state.selectedInitial,
      state.selectedMedial,
      state.selectedFinal,
      state.selectedTone
    )
  })

  const availableTones = computed(() => {
    if (!state.selectedInitial || !state.medialChosen || !state.selectedFinal) return []
    return getAvailableTones(state.selectedInitial, state.selectedMedial, state.selectedFinal)
  })

  const stepIndex = computed(() => stepOrder.indexOf(state.step))

  // Whether to show medial chips (only when 2+ options exist)
  const showMedialChips = computed(() => availableMedials.value.length > 1)

  function dispatch(action: BuilderAction) {
    switch (action.type) {
      case 'SELECT_INITIAL': {
        state.step = 'final'
        state.selectedInitial = action.initial
        state.selectedFinal = null
        state.selectedTone = null
        state.medialChosen = true
        // No direct combination available → auto-select the first usable medial.
        const medials = usableMedials(action.initial)
        state.selectedMedial = medials.includes(null) ? null : (medials[0] ?? null)
        break
      }

      case 'SELECT_MEDIAL':
        // Stay on 'final' step — medial is a filter, not a navigation step
        state.selectedMedial = action.medial
        state.selectedFinal = null
        state.selectedTone = null
        state.medialChosen = true
        break

      case 'SELECT_FINAL':
        state.step = 'tone'
        state.selectedFinal = action.final
        state.selectedTone = null
        break

      case 'SELECT_TONE':
        state.step = 'result'
        state.selectedTone = action.tone
        break

      case 'GO_BACK': {
        const currentIdx = stepOrder.indexOf(state.step)
        if (currentIdx <= 0) return
        const prevStep = stepOrder[currentIdx - 1]!
        state.step = prevStep
        if (prevStep === 'initial') {
          state.selectedInitial = null
          state.selectedMedial = null
          state.selectedFinal = null
          state.selectedTone = null
          state.medialChosen = false
        } else if (prevStep === 'final') {
          state.selectedFinal = null
          state.selectedTone = null
        } else if (prevStep === 'tone') {
          state.selectedTone = null
        }
        break
      }

      case 'RESET':
        Object.assign(state, { ...initialState })
        break
    }
  }

  return {
    state,
    availableMedials,
    availableFinals,
    availableTones,
    resultSyllable,
    stepIndex,
    showMedialChips,
    dispatch,
  }
}
