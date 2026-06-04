<script setup>
import { watch, onUnmounted } from 'vue'

const props = defineProps({
  // Controls visibility so the dialog can play both an enter and an exit
  // animation (a parent v-if would tear the component down before it could
  // animate out).
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
})
const emit = defineEmits(['close'])

// Lock background scroll while the modal is open, like Bootstrap does.
watch(
  () => props.show,
  (open) => document.body.classList.toggle('modal-open', open),
)
onUnmounted(() => document.body.classList.remove('modal-open'))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="show" class="modal-backdrop show"></div>
    </Transition>

    <Transition name="modal-pop">
      <div v-if="show" class="modal d-block" tabindex="-1" role="dialog" @click.self="emit('close')">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ title }}</h5>
              <button type="button" class="btn-close" aria-label="Close" @click="emit('close')"></button>
            </div>
            <div class="modal-body">
              <slot />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
