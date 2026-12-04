<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-dialog">
      <!-- MODAL HEADER -->
      <div class="modal-header">
        <h2>Configure mapping</h2>
        <button type="button" class="btn-close" @click="$emit('close')">
          <X :size="20" />
        </button>
      </div>

      <!-- EDIT / CREATE TABS -->
      <div class="modal-tabs">
        <button
          type="button"
          :class="['tab-link', { active: activeTab === 'edit' }]"
          @click="switchToEditTab"
        >
          Edit
        </button>
        <button
          type="button"
          :class="['tab-link', { active: activeTab === 'create' }]"
          @click="switchToCreateTab"
        >
          Create
        </button>
      </div>

      <!-- SCROLLABLE BODY -->
      <div class="modal-body">
        <!-- AUCTION HOUSE DROPDOWN -->
        <div class="form-group half-width">
          <label>Auction house</label>
          <select v-model="selectedAuction" @change="fetchMappingRules">
            <option value="IAA">IAA</option>
            <option value="Copart">Copart</option>
          </select>
        </div>

        <!-- SUMMARY COUNTER PILLS -->
        <div class="summary-pills">
          <span class="stat-pill">Direct &bull; {{ directCount }}</span>
          <span class="stat-pill">Conditional &bull; 0</span>
          <span class="stat-pill">Relational &bull; 0</span>
          <span class="stat-pill">Format array &bull; 0</span>
          <span class="stat-pill">Custom &bull; 0</span>
        </div>

        <!-- MAPPING TYPE FILTER -->
        <div class="form-group half-width">
          <label>Mapping type</label>
          <select v-model="filterType">
            <option value="ALL">All types</option>
            <option value="Map">Direct mapping</option>
          </select>
        </div>

        <div v-if="activeTab === 'create'" class="mapping-form">
          <div class="form-row-2">
            <div class="form-group">
              <label>Source field name <span class="req">*</span></label>
              <input
                v-model="form.source"
                type="text"
                required
                placeholder="e.g., VEHICLE.MAKE"
              />
            </div>

            <div class="form-group">
              <label>Revv field name <span class="req">*</span></label>
              <input
                v-model="form.target"
                type="text"
                required
                placeholder="e.g., Inventory.Description.Make"
              />
            </div>
          </div>

          <div class="type-conversion-block">
            <span class="section-label">
              Type conversion
              <Info :size="13" class="info-icon" />
            </span>

            <div class="form-row-2">
              <div class="form-group">
                <label>From type</label>
                <input
                  v-model="form.currentType"
                  type="text"
                  required
                  placeholder="e.g., string"
                />
              </div>

              <div class="form-group">
                <label>To type</label>
                <input v-model="form.newType" type="text" required placeholder="e.g., int" />
              </div>
            </div>

            <div class="form-actions-inline">
              <button
                type="button"
                class="btn-add-row"
                :disabled="isAdding || isSaving"
                @click="saveRowToList"
              >
                {{ isAdding ? 'Adding…' : '+ Add Mapping Row' }}
              </button>
            </div>
          </div>
        </div>

        <hr class="section-divider" />

        <!-- MAPPING LIST FROM API -->
        <div v-if="isLoading" class="list-status">Loading mappings from Rev_Demo API...</div>
        <div v-else-if="errorMessage" class="list-status error">{{ errorMessage }}</div>
        <div v-else class="rules-list">
          <div
            v-for="(item, index) in displayedFields"
            :key="index"
            class="rule-row"
          >
            <div class="rule-info">
              <div class="rule-main">
                <span class="field-text">{{ item.source || '(Empty Source)' }}</span>
                <span class="arrow">→</span>
                <span class="field-text">{{ item.target }}</span>
                <span class="bullet">&bull;</span>
                <span class="badge-direct">Direct mapping</span>
              </div>
              <div class="rule-sub">
                {{ formatTransformLabel(item.transform) }}
              </div>
            </div>

            <div class="rule-actions">
              <button
                type="button"
                class="icon-btn edit"
                title="Edit mapping"
                @click="openEditModal(item, index)"
              >
                <Pencil :size="15" />
              </button>
              <button
                type="button"
                class="icon-btn delete"
                title="Remove mapping"
                @click="requestDelete(item)"
              >
                <X :size="16" />
              </button>
            </div>
          </div>
        </div>
        <p v-if="saveErrorMessage" class="list-status error" role="alert">
          {{ saveErrorMessage }}
        </p>
        <p v-else-if="pendingUpdates.length || pendingDeletes.length" class="list-status">
          {{ pendingUpdates.length }} update(s) and {{ pendingDeletes.length }} deletion(s)
          staged. Click Apply to save them.
        </p>
      </div>

      <!-- MODAL FOOTER -->
      <div class="modal-footer">
        <button type="button" class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button
          type="button"
          class="btn-apply"
          :disabled="isSaving || isAdding"
          @click="applyChanges"
        >
          {{ isSaving ? 'Applying…' : 'Apply' }}
        </button>
      </div>
    </div>

    <EditMappingModal
      v-if="editingModalItem"
      :item="editingModalItem"
      @close="closeEditModal"
      @update="stageFieldUpdate"
    />
    <div
      v-if="fieldPendingDeletion"
      class="confirm-overlay"
      @click.self="fieldPendingDeletion = null"
    >
      <section
        class="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
      >
        <h2 id="confirm-delete-title">Remove mapping?</h2>
        <p>
          Do you want to remove the mapping for
          <strong>{{ fieldPendingDeletion.item.source }}</strong>?
          It will be deleted from the database when you click Apply.
        </p>
        <div class="confirm-actions">
          <button type="button" class="btn-cancel" @click="fieldPendingDeletion = null">
            Cancel
          </button>
          <button type="button" class="btn-delete-confirm" @click="confirmDelete">
            Remove
          </button>
        </div>
      </section>
    </div>
    <div
      v-if="toast"
      class="toast-message"
      :class="`toast-${toast.type}`"
      :role="toast.type === 'error' ? 'alert' : 'status'"
      aria-live="polite"
    >
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { X, Info, Pencil } from 'lucide-vue-next';
import api from '../services/api';
import EditMappingModal from './EditMappingModal.vue';
import { formatTransformPair, getTransformPairs } from '../utils/transform';

const emit = defineEmits(['close']);

// UI State
const activeTab = ref('edit');
const selectedAuction = ref('IAA');
const filterType = ref('ALL');
const isLoading = ref(false);
const errorMessage = ref('');
const saveErrorMessage = ref('');
const isSaving = ref(false);
const isAdding = ref(false);
const toast = ref(null);
let toastTimeout = null;
let successCloseTimeout = null;

// Data fetched from GET /api/auctionhouse/by-name/{name}/lcu-configuration?ruleType=Map
const fields = ref([]);
const originalSourceKeys = ref(new Set());
const pendingUpdates = ref([]);
const pendingDeletes = ref([]);
const editingModalItem = ref(null);
const editingModalIndex = ref(null);
const fieldPendingDeletion = ref(null);

// Form State mapped directly to API fields:
// form.source      -> API `source`
// form.target      -> API `target`
// form.currentType -> API `transform[0].from`
// form.newType     -> API `transform[0].to`
const form = ref({
  source: '',
  target: '',
  currentType: 'string',
  newType: 'string',
});

// Counts & Computed Lists
const directCount = computed(() => fields.value.length);

const displayedFields = computed(() => {
  if (filterType.value === 'ALL' || filterType.value === 'Map') {
    return fields.value;
  }
  return [];
});

/**
 * Formats transform pairs [{ from: "string", to: "int" }] -> "String → Int"
 */
function formatTransformLabel(transform) {
  const pairs = getTransformPairs(transform);
  return pairs.length > 0
    ? pairs.map(formatTransformPair).join(', ')
    : 'String → String';
}

function showToast(message, type, closeOnSuccess = true) {
  if (toastTimeout) {
    window.clearTimeout(toastTimeout);
  }
  if (successCloseTimeout) {
    window.clearTimeout(successCloseTimeout);
    successCloseTimeout = null;
  }

  toast.value = { message, type };
  toastTimeout = window.setTimeout(() => {
    toast.value = null;
    toastTimeout = null;
  }, type === 'success' ? 2500 : 5000);

  if (type === 'success' && closeOnSuccess) {
    successCloseTimeout = window.setTimeout(() => {
      emit('close');
      successCloseTimeout = null;
    }, 2000);
  }
}

/**
 * Loads Map rules from your Rev_Demo .NET 10 API
 */
async function fetchMappingRules() {
  isLoading.value = true;
  errorMessage.value = '';
  saveErrorMessage.value = '';
  pendingUpdates.value = [];
  pendingDeletes.value = [];
  originalSourceKeys.value = new Set();
  editingModalItem.value = null;
  fieldPendingDeletion.value = null;
  fields.value = [];
  resetForm();

  try {
    const response = await api.getLcuFieldRules(selectedAuction.value, 'Map');
    if (response.data && response.data.length > 0) {
      fields.value = response.data[0].fields || [];
      originalSourceKeys.value = new Set(
        fields.value
          .map((field) => field.source?.trim().toLowerCase())
          .filter(Boolean)
      );
    } else {
      fields.value = [];
    }
  } catch (err) {
    console.error('Error loading mapping rules:', err);
    errorMessage.value = 'Unable to connect to Rev_Demo API at http://localhost:5132.';
    fields.value = [];
    showToast(errorMessage.value, 'error');
  } finally {
    isLoading.value = false;
  }
}

function openEditModal(item, index) {
  const sourceKey = item.source?.trim().toLowerCase();
  if (!sourceKey || !originalSourceKeys.value.has(sourceKey)) {
    saveErrorMessage.value = 'Only mappings loaded from the API can be updated.';
    showToast(saveErrorMessage.value, 'error');
    return;
  }

  saveErrorMessage.value = '';
  editingModalItem.value = item;
  editingModalIndex.value = index;
}

function closeEditModal() {
  editingModalItem.value = null;
  editingModalIndex.value = null;
}

function stageFieldUpdate(updatedField) {
  const index = editingModalIndex.value;
  const currentField = index === null ? null : fields.value[index];
  const sourceKey = updatedField.source?.trim().toLowerCase();

  if (
    !currentField ||
    !sourceKey ||
    sourceKey !== currentField.source?.trim().toLowerCase() ||
    !originalSourceKeys.value.has(sourceKey)
  ) {
    saveErrorMessage.value = 'Only an existing source field can be updated.';
    showToast(saveErrorMessage.value, 'error');
    return;
  }

  const stagedField = {
    ...currentField,
    target: updatedField.target,
    transform: updatedField.transform,
  };
  fields.value.splice(index, 1, stagedField);

  const pendingIndex = pendingUpdates.value.findIndex(
    (field) => field.source.trim().toLowerCase() === sourceKey
  );
  if (pendingIndex === -1) {
    pendingUpdates.value.push({
      source: currentField.source,
      target: stagedField.target,
      transform: stagedField.transform,
    });
  } else {
    pendingUpdates.value[pendingIndex] = {
      source: currentField.source,
      target: stagedField.target,
      transform: stagedField.transform,
    };
  }

  saveErrorMessage.value = '';
  closeEditModal();
}

function switchToCreateTab() {
  activeTab.value = 'create';
  resetForm();
}

function switchToEditTab() {
  activeTab.value = 'edit';
  saveErrorMessage.value = '';
}

function resetForm() {
  form.value = {
    source: '',
    target: '',
    currentType: 'string',
    newType: 'string',
  };
}

async function saveRowToList() {
  const source = form.value.source.trim();
  const target = form.value.target.trim();
  const from = form.value.currentType.trim();
  const to = form.value.newType.trim();
  if (!source || !target || !from || !to) {
    saveErrorMessage.value = 'Please complete the source, target, From, and To fields.';
    showToast(saveErrorMessage.value, 'error');
    return;
  }

  const sourceKey = source.toLowerCase();
  const sourceAlreadyExists =
    originalSourceKeys.value.has(sourceKey) ||
    fields.value.some((field) => field.source?.trim().toLowerCase() === sourceKey);
  if (sourceAlreadyExists) {
    saveErrorMessage.value = 'A mapping with this source already exists. Use Edit to change it.';
    showToast(saveErrorMessage.value, 'error');
    return;
  }

  const newField = {
    source,
    target,
    transform: [{ from, to }],
  };

  isAdding.value = true;
  saveErrorMessage.value = '';
  try {
    await api.updateLcuFieldRules(selectedAuction.value, 'Map', [newField]);
    fields.value.unshift(newField);
    originalSourceKeys.value = new Set([...originalSourceKeys.value, sourceKey]);
    resetForm();
    showToast(`${source} mapping added successfully.`, 'success', false);
  } catch (err) {
    console.error('Error adding mapping:', err);
    saveErrorMessage.value =
      err.response?.data?.message ||
      err.response?.data?.Message ||
      'Failed to add mapping. Please try again.';
    showToast(saveErrorMessage.value, 'error');
  } finally {
    isAdding.value = false;
  }
}

function requestDelete(item) {
  const sourceKey = item.source?.trim().toLowerCase();
  if (!sourceKey || !originalSourceKeys.value.has(sourceKey)) {
    saveErrorMessage.value = 'Only saved mappings can be deleted.';
    showToast(saveErrorMessage.value, 'error');
    return;
  }

  fieldPendingDeletion.value = { item };
}

function confirmDelete() {
  const pending = fieldPendingDeletion.value;
  if (!pending) return;

  const sourceKey = pending.item.source.trim().toLowerCase();
  const currentIndex = fields.value.findIndex(
    (field) => field.source?.trim().toLowerCase() === sourceKey
  );
  if (currentIndex === -1) {
    fieldPendingDeletion.value = null;
    return;
  }

  fields.value.splice(currentIndex, 1);
  pendingUpdates.value = pendingUpdates.value.filter(
    (field) => field.source.trim().toLowerCase() !== sourceKey
  );
  if (!pendingDeletes.value.some((source) => source.trim().toLowerCase() === sourceKey)) {
    pendingDeletes.value.push(pending.item.source);
  }
  saveErrorMessage.value = '';
  fieldPendingDeletion.value = null;
}

async function applyChanges() {
  saveErrorMessage.value = '';
  if (pendingUpdates.value.length === 0 && pendingDeletes.value.length === 0) {
    emit('close');
    return;
  }

  const containsUnknownUpdateSource = pendingUpdates.value.some(
    (field) => !originalSourceKeys.value.has(field.source.trim().toLowerCase())
  );
  if (containsUnknownUpdateSource) {
    saveErrorMessage.value = 'Only existing source fields can be updated.';
    showToast(saveErrorMessage.value, 'error');
    return;
  }

  isSaving.value = true;
  try {
    if (pendingUpdates.value.length > 0) {
      await api.updateLcuFieldRules(selectedAuction.value, 'Map', pendingUpdates.value);
      pendingUpdates.value = [];
    }

    let deletedCount = 0;
    while (pendingDeletes.value.length > 0) {
      const source = pendingDeletes.value[0];
      await api.deleteLcuFieldRule(selectedAuction.value, 'Map', source);
      pendingDeletes.value.shift();
      originalSourceKeys.value.delete(source.trim().toLowerCase());
      deletedCount += 1;
    }

    if (deletedCount > 0) {
      const noun = deletedCount === 1 ? 'mapping' : 'mappings';
      showToast(`${deletedCount} ${noun} removed successfully.`, 'success');
    } else {
      showToast(`${selectedAuction.value} auction house updated successfully.`, 'success');
    }
  } catch (err) {
    console.error('Error updating mapping rules:', err);
    saveErrorMessage.value =
      err.response?.data?.message ||
      err.response?.data?.Message ||
      'Failed to update mapping rules. Please try again.';
    showToast(saveErrorMessage.value, 'error');
  } finally {
    isSaving.value = false;
  }
}

onMounted(() => {
  fetchMappingRules();
});

onUnmounted(() => {
  if (toastTimeout) {
    window.clearTimeout(toastTimeout);
  }
  if (successCloseTimeout) {
    window.clearTimeout(successCloseTimeout);
  }
});
</script>

<style scoped>
/* Dark Backdrop Overlay */
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

/* Modal Container */
.modal-dialog {
  background: #ffffff;
  width: 100%;
  max-width: 780px;
  max-height: 92vh;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

/* Header */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 12px 24px;
}

.modal-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #0f172a;
}

.btn-close {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

/* Edit | Create Tabs */
.modal-tabs {
  display: flex;
  gap: 24px;
  padding: 0 24px;
  border-bottom: 1px solid #e2e8f0;
}

.tab-link {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 10px 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
}

.tab-link.active {
  color: #061178;
  border-bottom-color: #061178;
}

/* Scrollable Body */
.modal-body {
  padding: 20px 24px;
  overflow-y: auto;
  flex: 1;
}

/* Form Controls */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.half-width {
  width: 38%;
  min-width: 220px;
}

.form-group label,
.section-label {
  font-size: 12.5px;
  font-weight: 500;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 4px;
}

.req {
  color: #ef4444;
}

.info-icon {
  color: #64748b;
}

input[type='text'],
select {
  height: 38px;
  padding: 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
  color: #0f172a;
  background-color: #ffffff;
  outline: none;
}

input[type='text']:focus,
select:focus {
  border-color: #061178;
}

/* Lavender Stat Pills */
.summary-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 6px 0 18px 0;
}

.stat-pill {
  background-color: #e0e7ff;
  color: #061178;
  font-size: 12.5px;
  font-weight: 600;
  padding: 7px 16px;
  border-radius: 999px;
}

/* Radios */
.radio-section {
  margin-top: 6px;
}

.radio-row {
  display: flex;
  gap: 24px;
  margin-top: 8px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #1e293b;
  cursor: pointer;
}

.radio-label input[type='radio'] {
  accent-color: #061178;
  width: 16px;
  height: 16px;
}

.section-divider {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 18px 0;
}

/* Grid Rows */
.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.type-conversion-block {
  margin-top: 4px;
}

.type-conversion-block > .section-label {
  margin-bottom: 10px;
}

.form-row-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr;
  gap: 14px;
}

.form-actions-inline {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.btn-add-row {
  background-color: #eef2ff;
  color: #061178;
  border: 1px solid #c7d2fe;
  border-radius: 6px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.btn-add-row:hover {
  background-color: #dbeafe;
}

.btn-text-cancel {
  background: none;
  border: none;
  color: #64748b;
  font-size: 12px;
  cursor: pointer;
}

/* Mapping List Rows */
.rules-list {
  display: flex;
  flex-direction: column;
}

.rule-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 8px;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.15s ease;
}

.rule-row:hover,
.rule-row.highlighted {
  background-color: #f8faff;
}

.rule-main {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
}

.arrow {
  color: #64748b;
}

.bullet {
  color: #94a3b8;
}

.badge-direct {
  background-color: #e0e7ff;
  color: #1d4ed8;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 999px;
}

.rule-sub {
  margin-top: 6px;
  font-size: 11.5px;
  font-style: italic;
  color: #64748b;
}

.rule-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

.icon-btn.edit {
  color: #1d4ed8;
}

.icon-btn.delete {
  color: #ef4444;
}

.list-status {
  padding: 24px;
  text-align: center;
  font-size: 13px;
  color: #64748b;
}

.list-status.error {
  color: #dc2626;
}

.bulk-upload-box {
  padding: 20px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  text-align: center;
  font-size: 13px;
  color: #475569;
}

/* Footer */
.modal-footer {
  padding: 14px 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background: #ffffff;
}

.btn-cancel {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #334155;
  border-radius: 6px;
  padding: 8px 18px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.btn-apply {
  background: #061178;
  border: none;
  color: #ffffff;
  border-radius: 6px;
  padding: 8px 22px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.btn-apply:hover {
  background: #0a1ca8;
}

.toast-message {
  position: fixed;
  top: 20px;
  left: 50%;
  z-index: 1200;
  max-width: min(480px, calc(100vw - 32px));
  padding: 12px 18px;
  transform: translateX(-50%);
  border-radius: 8px;
  color: #ffffff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.2);
  font-size: 13px;
  font-weight: 600;
}

.toast-success {
  background: #15803d;
}

.toast-error {
  background: #b91c1c;
}

.confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 1150;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.6);
}

.confirm-dialog {
  width: min(420px, 100%);
  padding: 24px;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.25);
}

.confirm-dialog h2 {
  margin: 0 0 10px;
  color: #0f172a;
  font-size: 18px;
}

.confirm-dialog p {
  margin: 0;
  color: #475569;
  font-size: 13px;
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.btn-delete-confirm {
  padding: 8px 18px;
  border: 0;
  border-radius: 6px;
  background: #dc2626;
  color: #ffffff;
  cursor: pointer;
  font-size: 13px;
}
</style>