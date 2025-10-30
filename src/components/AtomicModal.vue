
<script setup lang="ts">
import { createFocusTrap } from 'focus-trap'
import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  onUnmounted,
  ref,
  shallowRef,
  Transition,
  useAttrs,
  watch,
  withDirectives,
} from 'vue'

import type { FocusTrap } from 'focus-trap'
import type { Slot } from 'vue'

import { usePopupsManager } from '~/plugins/popups'
import findFirstLegitChild from '~/helpers/findFirstLegitChild'

type AtomicModalProps = {
  modelValue: boolean

  /**
   * 是否隱藏遮罩
   */
  hideBackdrop?: boolean

  /**
   * 是否禁止按下 Esc 鍵關閉 Modal
   */
  disableEscapePress?: boolean

  /**
   * 是否禁止點擊遮罩關閉 Modal
   */
  disableBackdropClick?: boolean

  transition?:
    | 'transition-fade'
    | 'transition-slide-up'
    | 'transition-slide-down'
    | 'transition-slide-right'
    | 'transition-slide-left'
    | (string & {})
}

type AtomicModalEmits = {
  (event: 'update:modelValue', value: boolean): void
  (event: 'container:click', value: MouseEvent): void
  (event: 'container:mousedown', value: MouseEvent): void
}

type AtomicModalSlots = {
  default?: () => ReturnType<Slot>
}

const props = withDefaults(defineProps<AtomicModalProps>(), {
  transition: undefined,
})

const emit = defineEmits<AtomicModalEmits>()

const slots = defineSlots<AtomicModalSlots>()

const attrs = useAttrs()

const instance = getCurrentInstance()!

const popups = usePopupsManager()

const containerRef = shallowRef<HTMLElement | null>(null)

const modelValueWritable = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  },
})

const modelValueLocal = ref(modelValueWritable.value)

const MaybeTransition = defineComponent({
  name: 'MaybeTransition',
  setup() {
    return () => {
      let child = findFirstLegitChild(slots.default?.())
      if (!child) return

      child = h(child, { tabindex: '-1' })
      child = withDirectives(child, [
        [
          {
            mounted(el: HTMLElement) {
              containerRef.value = el
            },
            updated(el: HTMLElement) {
              containerRef.value = el
            },
            unmounted() {
              containerRef.value = null
            },
          },
        ],
      ])

      if (props.transition) {
        return h(
          Transition,
          {
            appear: true,
            name: props.transition,
            onAfterLeave,
          },
          () => (modelValueWritable.value ? child : undefined),
        )
      }

      return child
    }
  },
})

let trap: FocusTrap | undefined

const onRootKeydown = (event: KeyboardEvent) => {
  if (props.disableEscapePress) return
  if (event.key !== 'Escape' || !popups.isTop(instance)) return

  event.preventDefault()
  modelValueWritable.value = false
}

const onBackdropClick = () => {
  if (props.disableBackdropClick) return
  if (!popups.isTop(instance)) return
  modelValueWritable.value = false
}

const onFocusout = (event: FocusEvent) => {
  if (event.relatedTarget) return
  ;(event.target as HTMLElement | null)?.focus()
}

const onAfterLeave = () => {
  modelValueLocal.value = false
}

watch(
  modelValueWritable,
  value => {
    if (value) {
      modelValueLocal.value = value
      return
    }

    if (!props.transition) {
      modelValueLocal.value = false
    }

    popups.remove(instance)
    trap?.deactivate()
    trap = undefined
  },
  {
    flush: 'sync',
  },
)

watch(
  modelValueLocal,
  value => {
    if (value) {
      popups.add(instance)
      popups.lock(instance)
      return
    }

    popups.unlock(instance)
  },
  {
    immediate: true,
  },
)

watch(containerRef, element => {
  if (!element) {
    return
  }

  trap = createFocusTrap(element, {
    clickOutsideDeactivates: true,
    escapeDeactivates: false,
    fallbackFocus: element,
  })

  trap.activate()
})

onUnmounted(() => {
  popups.remove(instance)
  popups.unlock(instance)
  trap?.deactivate()
  trap = undefined
})
</script>

<template>
  <Teleport
    v-if="modelValueLocal"
    to="body"
  >
    <div
      class="atomic-modal"
      role="presentation"
      v-bind="attrs"
      @focusout="onFocusout"
      @keydown="onRootKeydown"
    >
      <Transition
        v-if="!hideBackdrop"
        appear
        name="transition-fade"
      >
        <div
          v-if="modelValueWritable"
          aria-hidden="true"
          class="atomic-modal__backdrop"
          @click="onBackdropClick"
        />
      </Transition>
      <MaybeTransition />
    </div>
  </Teleport>
</template>

<style lang="scss">
.atomic-modal {
  position: fixed;
  inset: 0;

  &__backdrop {
    position: fixed;
    z-index: -1;
    background-color: rgba(0, 0, 0, 0.6);
    inset: 0;
  }
}
</style>
