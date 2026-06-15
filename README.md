# 水哪吒净水 — 电商网站

> React 18 + TypeScript + Zustand + TailwindCSS + Vite + PWA
> Gitee 自动构建部署 → 小程序 web-view 加载

## 🚀 工作流

```mermaid
graph LR
    A[Push 代码] --> B[Gitee CI/CD]
    B --> C[Linux 构建]
    C --> D[部署 Pages]
    D --> E[小程序 web-view]
```

## 📦 功能模块

- 🏠 首页 — Banner + 秒杀预告 + 智能推荐
- ⚡ 秒杀专区 — 场次切换/倒计时/限购/库存防护
- 🔧 净水服务 — 5项服务/预约/冲突/滤芯订阅
- 📚 水质百科 — 知识卡片
- 🛒 购物车 → 结算 → 支付闭环
- 📦 订单物流追踪 — 6步时间线
- 👤 用户系统 — 登录/注册/推荐码/积分/兑换
- 🔄 退换货 + 客服工单
- 📊 管理后台 — KPI/商品/订单/服务/用户/百科/积分/礼品/审计

## 🛠️ 开发

```bash
pnpm install
npx vite      # 开发服务器 http://localhost:5173
npx vite build # 生产构建
```

## 📍 部署

推送代码到 master 分支 → Gitee 自动构建部署

小程序 web-view 页面路径：`pages/website/website.wxml`

访问：`https://liuqiang1983.gitee.io/shuineza-water-purification`
