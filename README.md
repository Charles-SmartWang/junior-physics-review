# 人教版八年级物理上册 · 期末总复习互动课件

- **在线访问地址（GitHub Pages）**：https://charles-smartwang.github.io/junior-physics-review/
- **GitHub 仓库**：https://github.com/Charles-SmartWang/junior-physics-review
- **AI Studio 原工程**：https://ai.studio/apps/8263c4ea-9696-4677-b3fb-b41f2463d705

## 课件内容概览

- **全册覆盖**：人教版（2022 课标版）八年级上册第 1–6 章共 **28 节**（含跨学科实践《隔音房间模型》《厨房物态变化》《制作望远镜》）
- **增量过渡专页**：在第 2 章与第 3 章之间内置「前两章新增（Diff）」同源专页，方便课堂无缝补齐前两章遗漏与压轴模型
- **互动物理实验室**：内置 **21 个**内联 SVG 交互实验台（刻度尺/停表读数、$s\text{-}t$/$v\text{-}t$ 图像互译、运动鸣笛回声、不准温度计换算、光反射/平面镜/折射、凸透镜成像、天平与密度测量误差等）
- **讲练闭环**：**141 道**交互判断题（自动汇总错题本）、**135 道**四川各地期末真题（含 **94 张**原卷配图、`hint` 审题提示与 `pitfall` 易错提醒）、全六章 **20 条**零失分底线及分章挖空默写板

## 本地运行与构建

**环境要求**：Node.js

```bash
# 安装依赖
npm install

# 启动本地开发服务（默认 http://localhost:3000/）
npm run dev

# 类型检查与生产构建
npx tsc --noEmit
npm run build

# 本地预览构建产物
npx vite preview --port 3000 --host 0.0.0.0
```
