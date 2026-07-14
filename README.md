# Task Board Lite

Task Board Lite 是一个面向小团队的轻量级任务看板 MVP，目标是在不引入复杂权限和登录流程的前提下，演示团队隔离、任务状态流转、拖拽交互以及基础看板统计能力。

## 项目定位

本项目不追求成为完整的项目管理系统，而是重点验证以下能力：

- 需求拆解与系统设计
- 前后端协同实现
- 团队数据隔离
- 基础测试与 CI/CD 流程
- 使用 AI 协助开发时的工程判断能力

## 目标能力

### MVP 功能

- 创建团队
- 进入/切换团队
- 创建任务
- 拖拽任务到不同状态列
- 统计每个状态列中的任务数量
- 保证不同团队之间的数据隔离

### 非目标

- 登录/注册系统
- 复杂权限管理
- 评论、附件、提醒
- 实时协同与 WebSocket

## 文档

- [AI_USAGE.md](AI_USAGE.md)：记录与 AI 协作的关键过程和人工判断
- [REQUIREMENTS.md](REQUIREMENTS.md)：需求澄清、功能边界与验收标准
- [DESIGN.md](DESIGN.md)：系统架构、数据模型、接口设计与部署方案

## 推荐技术栈

- 前端：React + Vite + TypeScript
- 后端：Python + FastAPI
- 数据库：SQLite（本地）/ PostgreSQL（部署）
- 测试：pytest + Vitest + Testing Library
- CI/CD：GitHub Actions
- 部署：Vercel（前端）+ Render / Railway（后端）

## 目录结构

```text
task-board-lite/
├── README.md
├── AI_USAGE.md
├── REQUIREMENTS.md
├── DESIGN.md
├── AGENTS.md
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI/CD
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI 入口 + 全部路由
│   │   ├── database.py         # SQLAlchemy 模型 + 数据库初始化
│   │   └── schemas.py          # Pydantic 请求/响应模型
│   ├── tests/
│   │   └── test_board.py       # 7 个后端测试
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx             # 主页面（DndContext + 看板布局）
│   │   ├── api.ts              # API 客户端（统一 error handling）
│   │   ├── main.tsx            # React 入口
│   │   ├── components/
│   │   │   ├── TeamSelect.tsx  # 团队下拉 + 创建入口
│   │   │   ├── CreateTaskForm.tsx
│   │   │   ├── TaskCard.tsx    # 可拖拽任务卡片（useDraggable）
│   │   │   └── TaskColumn.tsx  # 状态列容器（useDroppable）
│   │   ├── App.test.tsx        # 4 个前端测试
│   │   └── test/
│   │       └── setup.ts
│   ├── .env
│   ├── vite.config.ts
│   └── package.json
└── .gitignore
```

## 本地开发说明

### 前置条件

- Python 3.10+
- Node.js 20+
- npm

### 后端

1. 进入后端目录并创建虚拟环境：

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

2. 启动 API 服务（默认监听 http://127.0.0.1:8000）：

```bash
uvicorn app.main:app --reload
```

3. 运行后端测试：

```bash
pytest tests/ -v
```

### 前端

1. 进入前端目录并安装依赖：

```bash
cd frontend
npm install
```

2. 配置环境变量（可选，默认连接 http://127.0.0.1:8000）：

```bash
# .env 文件中可自定义 API 地址
VITE_API_BASE=http://127.0.0.1:8000
```

3. 启动开发服务器（默认 http://localhost:5173）：

```bash
npm run dev
```

4. 运行前端测试：

```bash
npm test
```

5. 构建生产版本：

```bash
npm run build
```

## 质量要求

- 具备至少 1 个后端测试（当前：**7 个**，全部通过 ✅）
- 具备至少 1 个前端测试（当前：**4 个**，全部通过 ✅）
- README 中说明如何运行项目 ✅
- 文档与实现保持一致 ✅

## 交付说明

该项目适合作为远程作业提交，需提供：

- 可访问的 GitHub / Gitee / GitLab 仓库 ✅
- 可运行的 MVP ✅
- 说明性文档 ✅
- 基本测试与 CI 验证 ✅（GitHub Actions 自动验证）
