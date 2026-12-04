<template>
  <div>
    <div class="page-header">
      <h1>Configuration hub</h1>
      <p>Choose a configuration type to manage mappings and data setup</p>
    </div>

    <section class="hub-wrapper">
      <div class="panels-grid">
        <!-- LEFT PANEL: AUCTION -->
        <div class="domain-panel auction-panel">
          <div class="panel-top">
            <div class="panel-identity">
              <Building2 :size="44" stroke-width="1.5" class="domain-icon" />
              <div>
                <h2>Auction</h2>
                <p>Manage branches, locations and auction data mapping</p>
              </div>
            </div>

            <div class="pill-actions">
              <button type="button">Edit</button>
              <span class="divider">|</span>
              <button type="button">Create</button>
            </div>
          </div>

          <hr class="panel-divider" />

          <div class="subcards-list">
            <!-- Branches Sub-Card -->
            <div class="module-card">
              <div class="module-left">
                <Building :size="24" stroke-width="1.6" class="module-icon" />
                <div>
                  <h3>Branches</h3>
                  <p>Configure details related to branches and locations</p>
                </div>
              </div>
              <button type="button" class="btn-configure" @click="comingSoon('Branches')">
                Configure
              </button>
            </div>

            <!-- Mapping Sub-Card -> Opens ConfigureMappingModal -->
            <div class="module-card">
              <div class="module-left">
                <GitFork :size="24" stroke-width="1.6" class="module-icon" />
                <div>
                  <h3>Mapping</h3>
                  <p>Configure mapping based on auction</p>
                </div>
              </div>
              <button
                type="button"
                class="btn-configure"
                @click="isMappingModalOpen = true"
              >
                Configure
              </button>
            </div>
          </div>
        </div>

        <!-- RIGHT PANEL: CONSIGNOR -->
        <div class="domain-panel consignor-panel">
          <div class="panel-top">
            <div class="panel-identity">
              <User :size="44" stroke-width="1.5" class="domain-icon" />
              <div>
                <h2>Consignor</h2>
                <p>Configure mapping based on consignor data updates</p>
              </div>
            </div>

            <div class="pill-actions">
              <button type="button">Edit</button>
              <span class="divider">|</span>
              <button type="button">Create</button>
            </div>
          </div>

          <hr class="panel-divider" />

          <div class="subcards-list">
            <!-- Offices Sub-Card -->
            <div class="module-card">
              <div class="module-left">
                <Home :size="24" stroke-width="1.6" class="module-icon" />
                <div>
                  <h3>Offices</h3>
                  <p>Configure details related to office address</p>
                </div>
              </div>
              <button type="button" class="btn-configure" @click="comingSoon('Offices')">
                Configure
              </button>
            </div>

            <!-- Assignment Configuration Sub-Card -->
            <div class="module-card">
              <div class="module-left">
                <SlidersVertical :size="24" stroke-width="1.6" class="module-icon" />
                <div>
                  <h3>Assignment configuration</h3>
                  <p>Configure mapping based on consignor</p>
                </div>
              </div>
              <button
                type="button"
                class="btn-configure"
                @click="comingSoon('Assignment configuration')"
              >
                Configure
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CONFIGURE MAPPING MODAL -->
    <ConfigureMappingModal
      v-if="isMappingModalOpen"
      @close="isMappingModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import {
  Building2,
  Building,
  GitFork,
  User,
  Home,
  SlidersVertical,
} from 'lucide-vue-next';
import ConfigureMappingModal from '../components/ConfigureMappingModal.vue';

const isMappingModalOpen = ref(false);

function comingSoon(moduleName) {
  alert(`${moduleName} module will be implemented in the next step.`);
}
</script>

<style scoped>
/* Keep the exact same styles you already have in ConfigurationHub.vue */
.page-header h1 {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 6px 0;
  color: #0f172a;
}

.page-header p {
  font-size: 13px;
  color: #64748b;
  margin: 0 0 24px 0;
}

.hub-wrapper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
  max-width: 1120px;
}

.panels-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.domain-panel {
  border-radius: 10px;
  padding: 22px;
  border: 1px solid #e2e8f0;
}

.auction-panel {
  background: linear-gradient(180deg, #f8faff 0%, #e6ecff 100%);
}

.consignor-panel {
  background: linear-gradient(180deg, #f7fdf9 0%, #dcfce7 100%);
}

.panel-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.panel-identity {
  display: flex;
  align-items: center;
  gap: 14px;
}

.domain-icon {
  color: #475569;
  flex-shrink: 0;
}

.panel-identity h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #0f172a;
}

.panel-identity p {
  font-size: 12.5px;
  color: #475569;
  margin: 0;
}

.pill-actions {
  background-color: #dbeafe;
  border-radius: 999px;
  padding: 4px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pill-actions button {
  background: none;
  border: none;
  color: #061178;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  padding: 0;
}

.pill-actions .divider {
  color: #93c5fd;
}

.panel-divider {
  border: none;
  border-top: 1px solid rgba(148, 163, 184, 0.25);
  margin: 20px 0;
}

.subcards-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.module-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.module-left {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.module-icon {
  color: #475569;
  margin-top: 2px;
  flex-shrink: 0;
}

.module-left h3 {
  font-size: 14.5px;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #0f172a;
}

.module-left p {
  font-size: 12px;
  color: #64748b;
  margin: 0;
}

.btn-configure {
  align-self: flex-end;
  background-color: #061178;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 8px 18px;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.btn-configure:hover {
  background-color: #0a1ca8;
}
</style>