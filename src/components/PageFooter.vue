<template>
  <footer class="page-footer">
    <UiTip text="关于回旋标" placement="top">
      <div class="footer-brand" @click="$emit('about')">
        <RiTargetLine size="20" color="var(--color-primary, #C0392B)" />
        <span class="footer-brand-text">{{ BRAND_SERIES }}</span>
      </div>
    </UiTip>

    <div class="footer-actions">
      <UiTip text="企业信用" placement="top">
        <div class="footer-icon-btn" @click="$emit('credit-query')">
          <RiShieldCheckLine size="13" />
        </div>
      </UiTip>
      <UiTip text="招标网站" placement="top">
        <div class="footer-icon-btn" @click="$emit('bidding-sites')">
          <RiLinksLine size="13" />
        </div>
      </UiTip>
    </div>

    <span class="footer-copy">
      © {{ year }} {{ BRAND_NAME }} · Powered by <a :href="BRAND_POWERED_URL" target="_blank" rel="noopener noreferrer" class="footer-link">LightOS</a>
    </span>
  </footer>
</template>

<script setup>
import { BRAND_NAME, BRAND_SERIES, BRAND_POWERED_URL, BRAND_YEAR } from '../constants/brand';
import UiTip from './ui/UiTip.vue';

defineEmits(['credit-query', 'bidding-sites', 'about']);

const year = BRAND_YEAR;
</script>

<style scoped>
.page-footer {
  position: relative;
  height: var(--footer-h);
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  background: rgba(var(--glass-bg-rgb), 0.75);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  flex-shrink: 0;
}

.page-footer::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 0.7px;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-primary) 25%, transparent) 50%, transparent);
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: opacity var(--t-fast) var(--ease);
}

.footer-brand:hover {
  opacity: 0.72;
}

.footer-brand-text {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-body);
  white-space: nowrap;
}

.footer-actions {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.footer-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background-color: var(--color-bg-white);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--color-text-secondary);
  transition:
    background-color var(--t-base) var(--ease-spring),
    color var(--t-base) var(--ease-spring),
    transform var(--t-base) var(--ease-spring),
    box-shadow var(--t-base) var(--ease-spring);
}

.footer-icon-btn:hover {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--color-primary) 30%, transparent);
}

.footer-copy {
  font-size: 14px;
  color: var(--color-text-muted);
  white-space: nowrap;
}

.footer-link {
  color: var(--color-primary);
  text-decoration: none;
  transition: opacity var(--t-fast) var(--ease);
}

.footer-link:hover {
  opacity: 0.75;
  text-decoration: underline;
}
</style>
