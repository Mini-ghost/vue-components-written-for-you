import { computed, onUnmounted, readonly, ref, shallowRef, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import useMouse from '~/composables/useMouse'

type Coords = {
  x: number
  y: number
}

export default function useDrag(_enabled: MaybeRefOrGetter<boolean>) {
  const { x, y } = useMouse()

  let start: Coords | null = null

  const translate = ref<Coords>({ x: 0, y: 0 })

  const isDragging = shallowRef(false)

  const enabled = computed(() => toValue(_enabled))

  const addEventListener = () => {
    window.addEventListener('mousemove', onWindowMousemove)
    window.addEventListener('mouseup', onWindowMouseup)
  }

  const removeEventListener = () => {
    window.removeEventListener('mousemove', onWindowMousemove)
    window.removeEventListener('mouseup', onWindowMouseup)
  }

  const onDragStart = () => {
    if (!enabled.value) return

    start = {
      x: x.value - translate.value.x,
      y: y.value - translate.value.y,
    }

    isDragging.value = true
    addEventListener()
  }

  const onWindowMousemove = () => {
    if (!enabled.value) return
    if (!start) return

    translate.value.x = x.value - start.x
    translate.value.y = y.value - start.y
  }

  const onWindowMouseup = () => {
    start = null
    isDragging.value = false
    removeEventListener()
  }

  onUnmounted(() => {
    removeEventListener()
  })

  return {
    translate: readonly(translate),
    isDragging: readonly(isDragging),
    onDragStart,
  }
}
