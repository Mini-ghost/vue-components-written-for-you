<script setup lang="ts">
import { computed } from 'vue'

type AtomicDividerProps = {
  orientation?: 'horizontal' | 'vertical'
  textAlign?: 'start' | 'center' | 'end'
  decorative?: boolean
}

const props = withDefaults(defineProps<AtomicDividerProps>(), {
  orientation: 'horizontal',
  textAlign: 'center',
})

const slots = defineSlots()

const semantic = computed(() =>
  !props.decorative
    ? {
        role: 'separator',
        'aria-orientation': props.orientation,
      }
    : {
        role: 'none',
      },
)
</script>

<template>
  <div
    v-if="slots.default"
    class="atomic-divider"
    :class="[
      `atomic-divider--${props.orientation}`,
      `atomic-divider--${props.textAlign}`,
    ]"
    v-bind="semantic"
  >
    <span class="atomic-divider__wrapper">
      <slot name="default" />
    </span>
  </div>
  <hr
    v-else
    :aria-orientation="orientation"
    class="atomic-divider"
    :class="[
      `atomic-divider--${props.orientation}`,
    ]"
  >
</template>

<style lang="scss">
div.atomic-divider {
  display: flex;
  justify-content: center;
  align-items: center;

  &::before,
  &::after {
    content: '';
    display: block;
  }

  &--horizontal {
    &::before,
    &::after {
      width: var(--atomic-divider-size, 50%);
      border-top: 1px solid lightslategray;
    }
  }

  &--vertical {
    flex-direction: column;

    &::before,
    &::after {
      height: var(--atomic-divider-size, 50%);
      border-left: 1px solid lightslategray;
    }
  }
}

hr.atomic-divider {
  border: none;

  &--horizontal {
    border-top: 1px solid lightslategray;
    width: 100%;
  }

  &--vertical {
    border-left: 1px solid lightslategray;
    height: 100%;
  }
}

.atomic-divider {
  &--end {
    &::before {
      --atomic-divider-size: 90%;
    }

    &::after {
      --atomic-divider-size: 10%;
    }
  }

  &--start {
    &::before {
      --atomic-divider-size: 10%;
    }

    &::after {
      --atomic-divider-size: 90%;
    }
  }

  &__wrapper {
    display: inline-block;
  }

  &--horizontal &__wrapper {
    padding: 0 8px;
  }

  &--vertical &__wrapper {
    padding: 4px 0;
  }
}
</style>
