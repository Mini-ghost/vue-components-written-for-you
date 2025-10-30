<script lang="ts">
const toFixed = (value: number) => Number(value.toFixed(2))
</script>

<script setup lang="ts">
import { computed } from 'vue'

import usePercentage from '~/composables/usePercentage'

type Numberish = number | `${number}`

type AtomicProgressProps = {
  /**
   * @default 'linear'
   */
  variants?: 'linear' | 'circular'

  /**
   * @default 'primary'
   */
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info'

  /**
   * 持續動畫，在載入進度未知時使用。
   */
  indeterminate?: boolean

  /**
   * 當前的進度值。
   */
  value?: Numberish

  /**
   * 最大的進度值。
   */

  max?: Numberish

  /**
   * The thickness of the progress.
   * @default 8
   */
  thickness?: Numberish

  /**
   * The size of the progress.
   * @default 64
   */
  size?: Numberish

  /**
   * 是否顯示進度標籤
   * @default false
   */
  showLabel?: boolean | 'percentage' | 'value'
}

const props = withDefaults(defineProps<AtomicProgressProps>(), {
  variants: 'linear',
  color: 'primary',
  indeterminate: false,
  value: 0,
  max: 100,
  thickness: 8,
  size: 64,
  showLabel: false,
})

const BASE_CLASS = 'atomic-progress'
const rootClass = computed(() => [
  `${BASE_CLASS}--${props.color}`,
  `${BASE_CLASS}--${props.variants}`,
  props.indeterminate ? `${BASE_CLASS}--indeterminate` : '',
])

const percentage = usePercentage(
  () => Number(props.value),
  () => Number(props.max),
)

const halfSize = computed(() => Number(props.size) / 2)

const radius = computed(() => {
  return toFixed((Number(props.size) - Number(props.thickness)) / 2)
})

const circumference = computed(() => toFixed(2 * Math.PI * radius.value))

const length = computed(() => {
  return !props.indeterminate
    ? toFixed(circumference.value * (percentage.value / 100))
    : toFixed(circumference.value * 0.33)
})
</script>

<template>
  <div
    :aria-valuemax="max"
    aria-valuemin="0"
    :aria-valuenow="!indeterminate ? value : undefined"
    class="atomic-progress"
    :class="rootClass"
    role="progressbar"
    :style="{
      '--progress-thickness': `${thickness}px`,
      '--progress-size': `${size}px`,
    }"
  >
    <template v-if="variants === 'linear'">
      <div class="atomic-progress__track">
        <div
          class="atomic-progress__indicator"
          :style="!indeterminate
            ? {
              transform: `translateX(${percentage - 100}%)`,
              // width: `${percentage}%`
            }
            : undefined
          "
        />
      </div>
    </template>
    <template v-else>
      <svg
        aria-hidden="true"
        :height="size"
        :viewBox="`0 0 ${size} ${size}`"
        :width="size"
      >
        <circle
          class="atomic-progress__circular-track"
          :cx="halfSize"
          :cy="halfSize"
          fill="none"
          :r="radius"
          stroke="#F1F1F1"
          stroke-linecap="round"
          :stroke-width="thickness"
        />
        <template v-if="length">
          <circle
            class="atomic-progress__circular-indicator"
            :cx="halfSize"
            :cy="halfSize"
            fill="none"
            :r="radius"
            stroke="#1976D2"
            :stroke-dasharray="`${length} ${circumference}`"
            stroke-linecap="round"
            :stroke-width="thickness"
          />
        </template>
      </svg>
    </template>
    <span
      v-if="!indeterminate && (showLabel || $slots.default)"
      :class="variants === 'linear' ? 'atomic-progress__label' : 'atomic-progress__circular-label'"
    >
      <slot
        name="default"
        :percentage="percentage"
        :value="value"
      >
        {{ showLabel === 'value' ? value : `${percentage}%` }}
      </slot>
    </span>
  </div>
</template>

<style lang="scss">
@keyframes indeterminate-linear {
  0% {
    transform: translateX(-100%);
  }

  60% {
    transform: translateX(0%);
  }

  100% {
    transform: translateX(100%);
  }
}

@keyframes indeterminate-circular {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.atomic-progress {
  @each $color, $value in $color-map {
    &--#{$color} {
      --progress-color: #{$value};
    }
  }

  &--linear {
    display: flex;
    align-items: center;
    column-gap: 12px;
  }

  &__track {
    overflow: hidden;
    width: 100%;
    height: var(--progress-thickness);
    background-color: #f1f1f1;
    border-radius: 99999px;
  }

  &__indicator {
    height: 100%;
    background-color: var(--progress-color);
    border-radius: 99999px;
    transition: transform 0.3s;
  }

  &--linear#{&}--indeterminate &__indicator {
    animation: indeterminate-linear 2s ease infinite running;
  }

  &--circular {
    position: relative;
    display: inline-block;
    width: fit-content;
    height: fit-content;
  }

  &__circular-indicator {
    transform: rotate(-90deg);
    transform-origin: center;
    stroke: var(--progress-color);
  }

  &__circular-label {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 1.25rem;
  }

  &--circular#{&}--indeterminate &__circular-indicator {
    animation: indeterminate-circular 500ms linear infinite;
  }
}
</style>
