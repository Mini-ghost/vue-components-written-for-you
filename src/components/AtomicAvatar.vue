<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'

import type { ImgHTMLAttributes } from 'vue'

import isNumberish from '~/utils/isNumberish'
import toUnit from '~/utils/toUnit'

type AtomicAvatarProps = {
  /**
   * 大小
   *
   * @default 40
   */
  size?: 'small' | 'medium' | 'large' | `${number}` | number

  /**
   * 圓角
   *
   * @default 'full'
   */
  rounded?: `${number}` | number | 'full'

  /**
   * The `src` attribute for the `img` element.
   */
  src?: string

  /**
   * The `alt` attribute for the `img` element.
   */
  alt?: string

  /**
   * The `loading` attribute for the `img` element.
   */
  loading?: ImgHTMLAttributes['loading']
}

const props = withDefaults(defineProps<AtomicAvatarProps>(), {
  size: 'medium',
  rounded: 'full',
  src: undefined,
  alt: undefined,
  loading: 'lazy',
})

const isMounted = ref(false)
onMounted(() => (isMounted.value = true))

const isError = ref(false)

const isFallback = computed(() => {
  if (isMounted.value) {
    return isError.value
  }
  return false
})

const style = computed(() => {
  return {
    ...(isNumberish(props.size)
      ? {
          '--avatar-size': `${props.size}px`,
        }
      : null),
    '--avatar-rounded':
      props.rounded !== 'full' ? toUnit(props.rounded) : '9999px',
  }
})

const classes = computed(() => {
  const classes: string[] = []

  if (!isNumberish(props.size)) {
    classes.push(`atomic-avatar--${props.size}`)
  }

  return classes
})

const imageAttrs = computed(() => ({
  ...(typeof window === 'undefined' && {
    onerror: 'this.setAttribute("data-error", 1)',
  }),
}))

const onError = () => {
  isError.value = true
}

const imageRef = useTemplateRef('imageRef')

if (typeof window !== 'undefined') {
  const unwatch = watch(imageRef, image => {
    if (!image) return
    isError.value = image.dataset.error === '1'
    unwatch()
  })

  watch(
    () => props.src,
    () => {
      isError.value = false
    },
    { flush: 'post' },
  )
}
</script>

<template>
  <span
    class="atomic-avatar"
    :class="classes"
    :style="style"
  >
    <!--  -->
    <template v-if="src">
      <template v-if="isFallback">
        <span>
          <slot name="fallback">
            <slot name="default">
              {{ alt }}
            </slot>
          </slot>
        </span>
      </template>
      <img
        v-else
        ref="imageRef"
        :alt="alt"
        class="atomic-avatar__image"
        decoding="async"
        draggable="false"
        :height="size"
        :loading="loading"
        :src="src"
        :width="size"
        v-bind="imageAttrs"
        @error="onError"
      >
    </template>
    <template v-else>
      <slot name="default" />
    </template>
  </span>
</template>

<style lang="scss">
.atomic-avatar {
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  width: var(--avatar-size);
  height: var(--avatar-size);
  font-size: 1.25rem;
  font-weight: bold;
  background-color: #f3f4f6;
  border-radius: var(--avatar-rounded);
  user-select: none;
  overflow: hidden;

  &--small {
    --avatar-size: 24px;
  }

  &--medium {
    --avatar-size: 40px;
  }

  &--large {
    --avatar-size: 56px;
  }

  &__image {
    width: 100%;
    height: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
  }
}
</style>

