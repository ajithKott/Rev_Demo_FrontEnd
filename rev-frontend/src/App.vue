<!-- <script setup></script>

<template>
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
</template>

<style scoped></style> -->


<template>
  <div class="app-shell">
    <!-- TOP HEADER BAR -->
    <header class="top-navbar">
      <div class="brand-logo" @click="$router.push('/')">
        <span class="logo-bars">///</span>
        <span class="logo-text">REVV<small>AI</small></span>
      </div>

      <!-- <div class="user-profile">
        <div class="avatar-circle">SG</div>
        <div class="user-info">
          <span class="user-name">Shane guero</span>
          <span class="user-email">Someemail@gmail.com</span>
        </div>
      </div> -->
    </header>

    <!-- MAIN BODY: LEFT RAIL + ACTIVE PAGE VIEW -->
    <div class="main-layout">
      <aside class="sidebar">
        <nav class="nav-list">
          <button class="nav-item" type="button">
            <Home :size="20" stroke-width="1.75" />
            <span>Dashboard</span>
          </button>
          <button class="nav-item active" type="button" @click="$router.push('/')">
            <CarFront :size="20" stroke-width="1.75" />
            <span>Configure</span>
          </button>
          <button class="nav-item" type="button">
            <Truck :size="20" stroke-width="1.75" />
            <span>Stocks</span>
          </button>
          <button class="nav-item" type="button">
            <UserSquare2 :size="20" stroke-width="1.75" />
            <span>Users</span>
          </button>
        </nav>
      </aside>

      <main class="content-area">
        <!-- Dynamically renders ConfigurationHub.vue or AuctionMappingView.vue -->
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router';
import { Home, CarFront, Truck, UserSquare2 } from 'lucide-vue-next';
</script>

<style>
/* Global reset and font family */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  background-color: #f8fafc;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1e293b;
}
</style>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.top-navbar {
  height: 64px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  font-size: 20px;
  cursor: pointer;
}

.logo-bars {
  color: #22c55e;
  font-style: italic;
}

.logo-text {
  color: #061178;
}

.logo-text small {
  color: #22c55e;
  font-size: 11px;
  margin-left: 2px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #e2e8f0;
  color: #475569;
  font-weight: 600;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.user-email {
  font-size: 11px;
  color: #64748b;
}

.main-layout {
  display: flex;
  flex: 1;
}

.sidebar {
  width: 72px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  padding-top: 16px;
  flex-shrink: 0;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  background: transparent;
  border: none;
  padding: 12px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #64748b;
  cursor: pointer;
  border-left: 3px solid transparent;
}

.nav-item.active {
  background-color: #eef2ff;
  color: #061178;
  font-weight: 600;
  border-left-color: #061178;
}

.content-area {
  flex: 1;
  padding: 28px 36px;
}
</style>