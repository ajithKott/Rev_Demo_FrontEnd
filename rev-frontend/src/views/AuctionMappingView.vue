<template>
  <div class="mapping-page">
    <!-- HEADER & BACK BUTTON -->
    <div class="header-row">
      <div>
        <button type="button" class="btn-back" @click="router.push('/')">
          ← Back to Configuration Hub
        </button>
        <h1>Auction Field Mapping — {{ selectedAuction }}</h1>
        <p>
          Active Rule Group Type: <span class="type-badge">{{ ruleGroupType }}</span>
        </p>
      </div>

      <!-- Auction House Dropdown -->
      <div class="filter-box">
        <label for="auctionSelect">Auction House</label>
        <select id="auctionSelect" v-model="selectedAuction" @change="fetchMappingData">
          <option value="IAA">IAA</option>
          <option value="Copart">Copart</option>
        </select>
      </div>
    </div>

    <!-- MAPPING RULES CARD -->
    <div class="table-card">
      <!-- Rule Type Tabs (Map active now; remaining 4 types ready to unlock later) -->
      <div class="tabs-row">
        <button
          v-for="tab in ruleTabs"
          :key="tab.key"
          type="button"
          :class="['tab-btn', { active: activeRuleType === tab.key, disabled: !tab.enabled }]"
          :disabled="!tab.enabled"
        >
          {{ tab.label }}
          <span v-if="tab.enabled" class="count-pill">{{ fields.length }}</span>
          <span v-else class="soon-pill">Later</span>
        </button>
      </div>

      <!-- Search Filter Bar -->
      <div class="search-bar">
        <input
          v-model="searchText"
          type="text"
          placeholder="Search Source (e.g., VEHICLE.VIN) or Target (e.g., Inventory.Vin)..."
        />
        <span class="summary-text">
          Showing {{ filteredFields.length }} of {{ fields.length }} fields
        </span>
      </div>

      <!-- Loading, Error, Empty, or Data Table -->
      <div v-if="isLoading" class="status-box">Loading mapping fields from Rev_Demo API...</div>
      <div v-else-if="errorMessage" class="status-box error">{{ errorMessage }}</div>
      <div v-else-if="filteredFields.length === 0" class="status-box">
        No mapping fields found matching "{{ searchText }}".
      </div>
      <div v-else class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 60px;">#</th>
              <th>Source Field (Auction Payload)</th>
              <th>Target Field (Internal Inventory)</th>
              <th style="width: 220px;">Transform</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in filteredFields" :key="index">
              <td class="muted">{{ index + 1 }}</td>
              <td class="mono">{{ item.source || '—' }}</td>
              <td class="mono target">{{ item.target || '—' }}</td>
              <td>
                <div v-if="item.transform && item.transform.length" class="pills">
                  <span
                    v-for="(transform, i) in getTransformPairs(item.transform)"
                    :key="i"
                    class="transform-pill"
                  >
                    {{ formatTransformPair(transform) }}
                  </span>
                </div>
                <span v-else class="muted">None</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';
import { formatTransformPair, getTransformPairs } from '../utils/transform';

const router = useRouter();

// Reactive state
const selectedAuction = ref('IAA');
const activeRuleType = ref('Map');
const ruleGroupType = ref('Map');
const fields = ref([]);
const searchText = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

// All 5 FieldRules types (Map enabled initially; toggle enabled: true later for others)
const ruleTabs = [
  { key: 'Map', label: 'Map', enabled: true },
  { key: 'ConditionalMap', label: 'ConditionalMap', enabled: false },
  { key: 'RelationalMap', label: 'RelationalMap', enabled: false },
  { key: 'FormatArrayMap', label: 'FormatArrayMap', enabled: false },
  { key: 'CustomMap', label: 'CustomMap', enabled: false },
];

// Client-side search across Source and Target fields
const filteredFields = computed(() => {
  if (!searchText.value.trim()) return fields.value;
  const query = searchText.value.toLowerCase();
  return fields.value.filter(
    (row) =>
      (row.source && row.source.toLowerCase().includes(query)) ||
      (row.target && row.target.toLowerCase().includes(query))
  );
});

/**
 * Calls GET /api/auctionhouse/by-name/{name}/lcu-configuration?ruleType=Map
 * Reads top-level `type` ("Map") and the `fields` array from response.data[0].
 */
async function fetchMappingData() {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const response = await api.getLcuFieldRules(selectedAuction.value, activeRuleType.value);

    if (response.data && response.data.length > 0) {
      ruleGroupType.value = response.data[0].type;
      fields.value = response.data[0].fields || [];
    } else {
      fields.value = [];
    }
  } catch (err) {
    console.error('Error fetching mapping rules:', err);
    errorMessage.value =
      'Failed to load mapping rules. Ensure Rev_Demo API is running on https://localhost:44339.';
    fields.value = [];
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  fetchMappingData();
});
</script>

<style scoped>
.mapping-page {
  max-width: 1180px;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
}

.btn-back {
  background: none;
  border: none;
  color: #061178;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  padding: 0 0 8px 0;
}

.header-row h1 {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 6px 0;
  color: #0f172a;
}

.header-row p {
  font-size: 13px;
  color: #64748b;
  margin: 0;
}

.type-badge {
  background: #dbeafe;
  color: #061178;
  font-weight: 700;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
}

.filter-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-box label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}

.filter-box select {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  font-size: 13px;
  min-width: 180px;
}

.table-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
}

.tabs-row {
  display: flex;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 16px;
  gap: 8px;
}

.tab-btn {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 14px 16px;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.tab-btn.active {
  color: #061178;
  border-bottom-color: #061178;
}

.tab-btn.disabled {
  color: #94a3b8;
  cursor: not-allowed;
}

.count-pill {
  background: #dbeafe;
  color: #061178;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
}

.soon-pill {
  background: #e2e8f0;
  color: #64748b;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
}

.search-bar {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f1f5f9;
}

.search-bar input {
  width: 420px;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
}

.summary-text {
  font-size: 12.5px;
  color: #64748b;
}

.table-scroll {
  max-height: 540px;
  overflow-y: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.data-table th {
  position: sticky;
  top: 0;
  background: #f8fafc;
  padding: 12px 16px;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  border-bottom: 1px solid #e2e8f0;
}

.data-table td {
  padding: 11px 16px;
  font-size: 13px;
  border-bottom: 1px solid #f1f5f9;
}

.data-table tr:hover {
  background-color: #f8faff;
}

.mono {
  font-family: Consolas, 'Courier New', monospace;
  font-size: 12.5px;
}

.target {
  color: #061178;
  font-weight: 500;
}

.pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.transform-pill {
  background: #eef2ff;
  color: #3730a3;
  border: 1px solid #c7d2fe;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-family: monospace;
}

.muted {
  color: #94a3b8;
  font-size: 12px;
}

.status-box {
  padding: 40px;
  text-align: center;
  color: #64748b;
}

.status-box.error {
  color: #dc2626;
}
</style>