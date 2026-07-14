# 系统设计方案

## 1. 设计目标

本项目采用”轻量级、可演示、可测试”的设计思路，确保在最小复杂度下完成任务看板 MVP。

## 2. 架构图

```text
+-------------------+        +-------------------+
|   Frontend UI     | <----> |   Backend API     |
|  React + Vite     |        |  FastAPI + Python |
|  @dnd-kit (拖拽)  |        |  SQLAlchemy ORM   |
+-------------------+        +-------------------+
                 |                     |
                 v                     v
         +-------------------+   +-------------------+
         |   SQLite / PG    |   |   CI / Deploy     |
         |   数据库         |   |  GitHub Actions  |
         +-------------------+   +-------------------+
```

## 3. 核心数据模型

### Team（teams 表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT (PK) | 团队唯一标识 |
| name | TEXT (NOT NULL) | 团队名称 |
| created_at | DATETIME | 创建时间 |

### Task（tasks 表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT (PK) | 任务唯一标识 |
| team_id | TEXT (FK → teams.id, NOT NULL) | 所属团队 |
| title | TEXT (NOT NULL) | 任务标题 |
| status | TEXT (NOT NULL) | 状态：todo / in_progress / done |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 最后更新时间 |
| version | INTEGER (DEFAULT 1) | 乐观锁版本号 |

### Member（tasks 表中预留扩展）

当前 MVP 不单独建表，任务通过 `team_id` 关联团队作为最小数据边界。

## 4. 接口设计

### 4.1 健康检查

- **GET /health**
- 返回：`{ “status”: “healthy” }`
- 用途：CI/CD 和部署平台探测服务可用性

### 4.2 团队列表

- **GET /teams**
- 返回：`[{ id, name, created_at }, ...]`

### 4.3 创建团队

- **POST /teams**
- 请求体：`{ “name”: “研发团队” }`
- 返回：创建后的团队对象 `{ id, name, created_at }`

### 4.4 创建任务

- **POST /teams/{teamId}/tasks**
- 请求体：`{ “title”: “完成需求评审”, “status”: “todo” }`
- 返回：创建后的任务对象 `{ id, team_id, title, status, created_at, updated_at, version }`
- 校验：status 必须是 `todo` / `in_progress` / `done` 之一

### 4.5 更新任务状态

- **PATCH /tasks/{taskId}/status**
- 请求体：`{ “status”: “in_progress”, “version”: 1 }`
- 返回：更新后的任务对象
- 乐观锁：若传入的 version 与服务端不一致，返回 **409 Conflict**

### 4.6 查询看板数据

- **GET /teams/{teamId}/board**
- 返回：`{ team_id, tasks: [...] }`，当前团队下的所有任务

## 5. 团队隔离方案

团队隔离是本项目最重要的设计点之一。为保证数据安全与业务正确性，所有任务查询与写入都必须带上 team_id。

### 实现方式

1. 任务表中包含 `team_id` 字段，通过外键关联 teams 表。
2. 后端在创建、查询、更新任务时，统一以 `team_id` 为边界进行过滤：
   - `GET /teams/{team_id}/board` 使用 `WHERE team_id = ?` 查询
   - `POST /teams/{team_id}/tasks` 强制绑定 team_id
3. 任何不存在的 team_id 请求返回 **404**。
4. 前端切换团队时，只加载当前团队的看板数据，不存在跨团队泄露的可能。

## 6. 拖拽状态更新与并发处理

### 前端行为

- 使用 `@dnd-kit/core` 库实现拖拽交互。
- 用户拖拽任务卡片到目标列时，前端立即通过 `PATCH /tasks/{id}/status` 发送请求。
- 采用 `PointerSensor` 并设置 `activationConstraint: { distance: 5 }` 防止误触。

### 后端处理

- 后端在更新状态时传入 `version` 字段进行乐观锁控制。
- 若请求中的 `version` 与服务端当前 `version` 不匹配，返回 **409**，提示用户刷新后重试。
- 成功更新后 `version` 自增 1，`updated_at` 刷新为当前时间。

### 一致性保障

- 前端显示基于后端最新状态更新。
- 状态变化通过 API 持久化（SQLite），避免仅靠前端状态变更。
- 乐观锁可防止多用户或多 tab 场景下的丢失更新。

## 7. 技术栈选择与理由

### 前端

- React 18 + Vite 5 + TypeScript
- `@dnd-kit/core`：拖拽交互，纯 React 实现，TS 支持好
- Vitest + Testing Library：组件测试

### 后端

- Python 3.12+ + FastAPI
- SQLAlchemy 2.0 ORM：统一数据库操作，支持 SQLite / PostgreSQL 平滑切换
- 原因：接口开发快速，类型提示清晰，适合做小型服务端 MVP。

### 数据库

- SQLite（本地开发）：零配置，`.db` 文件随项目存储
- PostgreSQL（部署）：通过修改 `DATABASE_URL` 环境变量即可切换

### 测试

- pytest 8.x：后端 API 测试
- Vitest 2.x + @testing-library/react：前端组件测试

## 8. CI/CD 与部署方案

### CI/CD

- 使用 GitHub Actions（`.github/workflows/ci.yml`）自动执行测试与构建。
- 触发条件：push 到 main/master 分支或 Pull Request。
- 执行步骤：
  1. 安装后端依赖 → 运行 pytest（7 个测试）
  2. 安装前端依赖 → 运行 vitest（4 个测试）→ 构建前端产物

### 部署

- 前端部署到 Vercel
- 后端部署到 Render 或 Railway
- 数据库使用 PostgreSQL 服务实例，生产环境通过环境变量注入 `DATABASE_URL`

## 9. 可观测性与运营

### 基础可观测性

- 提供 `/health` 健康检查接口
- FastAPI 自带请求日志
- SQLAlchemy 的 SQL 日志可在开发模式下开启

### 运营建议

- 将关键环境变量放在配置文件或部署平台环境变量中
- 在 README 中说明如何查看日志、重启服务与常见错误处理
- 为后续迭代预留监控与告警扩展空间

## 10. AI 设计与人工干预

### 来自 AI 的设计

- 初步架构拆解（前后端分离 + REST API）
- 基础接口设计草图（team/task CRUD）
- 数据模型建议（team_id 外键隔离）
- SQLAlchemy ORM 模型定义
- GitHub Actions CI 模板
- @dnd-kit 拖拽组件封装模式

### 我做出的人工干预

1. **取消不必要的登录流程**：作业要求”无登录”，AI 初始方案倾向于引入 JWT 认证体系。
2. **团队隔离后端保证**：AI 初始方案容易把团队隔离理解成”前端筛选”，我将其明确为”后端 SQL WHERE team_id = ? 是唯一防线”。
3. **拖拽 = 前端交互 + 后端持久化 + 乐观锁**：AI 初始只考虑了前端局部状态变更，我补充了 `PATCH /tasks/{id}/status` 的持久化 + version 冲突检测。
4. **SQLAlchemy 方案简化**：AI 建议引入 Alembic 迁移和 Service 层，我决定在 MVP 阶段直接使用 `Base.metadata.create_all()` 初始化，避免引入额外工具。
5. **前端技术选型调整**：AI 建议 `react-beautiful-dnd`，我改为 `@dnd-kit/core`（更活跃、API 更现代、包体积更小）。
6. **API 客户端抽象**：AI 生成的 `api.ts` 模块，我补充了环境变量支持（`VITE_API_BASE`）。
7. **测试用例扩充**：AI 生成了 3 个基础后端测试 + 1 个前端测试骨架，我补充到 7+4 个，覆盖健康检查、版本冲突、非法状态、404 等边界情况。
