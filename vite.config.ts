import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, isPreview }) => ({
  base:
    process.env.VITE_BASE_PATH ??
    (command === 'build' || isPreview ? '/EmberHypsometer/' : '/'),
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('node_modules')) {
            return 'vendor-react';
          }
          if (normalized.includes('/src/ui/analytics/')) {
            return 'ui-analytics';
          }
          if (
            normalized.includes('/src/ui/GameEndingScreen') ||
            normalized.includes('/src/ui/FinalGameResultsScreen') ||
            normalized.includes('/src/ui/FinalScientificReport') ||
            normalized.includes('/src/ui/OverallMasteryDisplay') ||
            normalized.includes('/src/ui/LevelCompletionScreen') ||
            normalized.includes('/src/ui/Level2CompletionScreen') ||
            normalized.includes('/src/ui/StarRatingDisplay') ||
            normalized.includes('/src/ui/CinematicIntro')
          ) {
            return 'ui-campaign';
          }
          if (
            normalized.includes('/src/ui/HowToPlayModal') ||
            normalized.includes('/src/ui/CreditsModal') ||
            normalized.includes('/src/ui/LevelSelectModal') ||
            normalized.includes('/src/ui/SettingsModal')
          ) {
            return 'ui-menu-modals';
          }
          if (
            normalized.includes('/src/heat/') ||
            normalized.includes('/src/barometric/') ||
            normalized.includes('/src/hypsometer/') ||
            normalized.includes('/src/elevation/') ||
            normalized.includes('/src/mechanics/') ||
            normalized.includes('/src/environment/') ||
            normalized.includes('/src/progression/')
          ) {
            return 'sim-core';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
}));
