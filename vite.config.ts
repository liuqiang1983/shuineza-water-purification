import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  // 生产环境基础路径
  base: '/',
  // 解析配置
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // 开发服务器配置
  server: {
    port: 5000,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: {
      overlay: true,
      path: '/hot/vite-hmr',
      port: 6000,
      clientPort: 443,
      timeout: 30000,
    },
    watch: {
      usePolling: true,
      interval: 100,
    }
  },
  // 构建配置
  build: {
    // 输出目录
    outDir: 'dist',
    // 静态资源目录
    assetsDir: 'assets',
    // 不生成sourcemap
    sourcemap: false,
    // 清空输出目录
    emptyOutDir: true,
    // 代码分割策略 - 必须是函数形式(Vite 8/Rolldown要求)
    rollupOptions: {
      output: {
        manualChunks(id) {
          // React核心库
          if (id.includes('/react/') || id.includes('/react-dom/')) {
            return 'vendor-react';
          }
          // 路由库
          if (id.includes('/react-router-dom/') || id.includes('/@remix-run/')) {
            return 'vendor-router';
          }
          // 状态管理
          if (id.includes('/zustand/')) {
            return 'vendor-zustand';
          }
          // 图标库
          if (id.includes('/lucide-react/')) {
            return 'vendor-lucide';
          }
          // 其他node_modules依赖
          if (id.includes('/node_modules/')) {
            return 'vendor';
          }
          // 返回undefined表示不单独分割
          return undefined;
        },
      },
    },
  },
});
