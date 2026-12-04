<template>
  <div class="edit-mapping-overlay" @click.self="emit('close')">
    <section
      class="edit-mapping-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-mapping-title"
    >
      <header class="edit-mapping-header">
        <div>
          <h2 id="edit-mapping-title">Edit mapping</h2>
          <p>Update this existing mapping. The source field is fixed.</p>
        </div>
        <button type="button" class="edit-mapping-close" aria-label="Close" @click="emit('close')">
          <X :size="20" />
        </button>
      </header>

      <div class="edit-mapping-body">
        <div class="edit-mapping-field">
          <label for="mapping-source">Source field</label>
          <input id="mapping-source" :value="item.source" type="text" readonly />
        </div>

        <div class="edit-mapping-field">
          <label for="mapping-target">Target field</label>
          <input id="mapping-target" v-model="target" type="text" required />
        </div>

        <div class="edit-mapping-transform-header">
          <h3>Type transforms</h3>
          <button type="button" class="edit-mapping-add" @click="addTransform">
            Add transform
          </button>
        </div>

        <div v-if="transforms.length === 0" class="edit-mapping-empty">
          No transform pairs. Add one if this mapping needs a type conversion.
        </div>

        <div
          v-for="(transform, index) in transforms"
          :key="index"
          class="edit-mapping-transform-row"
        >
          <div class="edit-mapping-field">
            <label :for="`transform-from-${index}`">From</label>
            <input :id="`transform-from-${index}`" v-model="transform.from" type="text" />
          </div>
          <div class="edit-mapping-field">
            <label :for="`transform-to-${index}`">To</label>
            <input :id="`transform-to-${index}`" v-model="transform.to" type="text" />
          </div>
          <button
            type="button"
            class="edit-mapping-remove"
            :aria-label="`Remove transform ${index + 1}`"
            @click="removeTransform(index)"
          >
            Remove
          </button>
        </div>

        <p v-if="errorMessage" class="edit-mapping-error" role="alert">{{ errorMessage }}</p>
      </div>

      <footer class="edit-mapping-footer">
        <button type="button" class="edit-mapping-secondary" @click="emit('close')">Cancel</button>
        <button type="button" class="edit-mapping-primary" @click="stageUpdate">Update</button>
      </footer>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { X } from 'lucide-vue-next';
import { getTransformPairs } from '../utils/transform';

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['close', 'update']);

const target = ref(props.item.target || '');
const transforms = ref(getTransformPairs(props.item.transform).map((pair) => ({ ...pair })));
const errorMessage = ref('');

function addTransform() {
  transforms.value.push({ from: 'string', to: 'string' });
}

function removeTransform(index) {
  transforms.value.splice(index, 1);
}

function stageUpdate() {
  const updatedTarget = target.value.trim();
  if (!updatedTarget) {
    errorMessage.value = 'Target field is required.';
    return;
  }

  if (transforms.value.some((pair) => !pair.from.trim() || !pair.to.trim())) {
    errorMessage.value = 'Both From and To are required for each transform.';
    return;
  }

  emit('update', {
    source: props.item.source,
    target: updatedTarget,
    transform: transforms.value.map(({ from, to }) => ({ from: from.trim(), to: to.trim() })),
  });
}
</script>

<style scoped>
.edit-mapping-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.6);
}

.edit-mapping-dialog {
  width: min(620px, 100%);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.25);
}

.edit-mapping-header,
.edit-mapping-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
}

.edit-mapping-header {
  border-bottom: 1px solid #e2e8f0;
}

.edit-mapping-header h2,
.edit-mapping-transform-header h3 {
  margin: 0;
  color: #0f172a;
  font-size: 17px;
}

.edit-mapping-header p {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 12px;
}

.edit-mapping-close,
.edit-mapping-add,
.edit-mapping-remove {
  border: 0;
  background: transparent;
  cursor: pointer;
}

.edit-mapping-close {
  display: flex;
  padding: 4px;
  color: #64748b;
}

.edit-mapping-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  padding: 22px;
}

.edit-mapping-field {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6px;
}

.edit-mapping-field label {
  color: #334155;
  font-size: 12px;
  font-weight: 600;
}

.edit-mapping-field input {
  height: 38px;
  padding: 0 11px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  color: #0f172a;
  font-size: 13px;
}

.edit-mapping-field input:read-only {
  background: #f1f5f9;
  color: #64748b;
}

.edit-mapping-transform-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.edit-mapping-transform-header h3 {
  font-size: 14px;
}

.edit-mapping-add {
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 600;
}

.edit-mapping-transform-row {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.edit-mapping-remove {
  padding: 10px 0;
  color: #dc2626;
  font-size: 12px;
}

.edit-mapping-empty {
  color: #64748b;
  font-size: 12px;
}

.edit-mapping-error {
  margin: 0;
  color: #dc2626;
  font-size: 12px;
}

.edit-mapping-footer {
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #e2e8f0;
}

.edit-mapping-secondary,
.edit-mapping-primary {
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
}

.edit-mapping-secondary {
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
}

.edit-mapping-primary {
  border: 0;
  background: #061178;
  color: #fff;
}
</style>
