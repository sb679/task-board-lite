# AI 协作过程说明

## 目的

本文件用于说明本项目在需求澄清、系统设计、实现与测试阶段，如何使用 AI，并明确哪些决策来自 AI，哪些决策由本人人工判断完成。

## 使用方式

在项目开发过程中，我将 AI 作为“辅助设计与代码生成工具”使用，而不是“直接照抄输出结果”。我会先给出需求背景，再让 AI 生成初始方案，随后通过人工判断补齐边界、修正不合理设计，并确保方案能真正落地。

## 关键协作过程

### 1. 需求拆解阶段

我先向 AI 提供项目背景和约束条件，要求其帮我把看似简单的看板系统拆解为可执行的 MVP 需求。

AI 的输出帮助我梳理了：

- 团队、任务、状态、成员的基本概念
- MVP 需要包含哪些功能
- 哪些功能属于后续增强，而不是当前版本范围

### 2. 设计阶段

我让 AI 生成了初步的架构草图、接口设计和数据模型建议。

在这一步中，我重点检查了以下问题：

- 是否把“团队隔离”当成一个核心约束，而不是附属功能
- 是否把“拖拽状态更新”设计为简单前端局部修改，而没有考虑后端一致性
- 是否引入了过度复杂的登录/权限机制

### 3. 人工干预点

我对 AI 的方案做了以下关键修正：

1. 取消了不必要的登录流程
   - 原因：作业要求是“无登录，但有进入团队的概念”，因此不需要引入用户认证系统。

2. 明确了团队隔离为核心设计重点
   - AI 初始方案容易把团队隔离理解成“前端筛选”，我纠正为“后端必须基于 team_id 做严格数据过滤”。

3. 把拖拽行为设计为“前端交互 + 后端状态更新”
   - 不仅要能拖拽，还要确保状态变更在后端被正确持久化，避免前端显示与数据库状态不一致。

4. 保留最小可用实现，而非过度扩展
   - AI 生成的方案很容易扩展到评论、权限、通知等能力，但本次作业只需要 MVP，因此我主动收敛范围。

## AI 的价值

AI 在本项目中的主要价值包括：

- 帮助快速生成需求拆解和文档框架
- 协助设计接口与数据结构
- 生成测试样例骨架
- 提高开发效率，降低手工编写样板代码的成本

## 我的角色

我负责：

- 设定核心约束与业务边界
- 判断 AI 方案是否符合作业要求
- 修正不合理的抽象和过度设计
- 将方案转化为可运行的代码与可验证的测试

## 结论

本项目不是”让 AI 直接替我完成所有工作”，而是通过 AI 提升效率，并由我来保证方案的正确性、完整性和可交付性。

---

## 附一：第二轮开发迭代记录（2025-07-14）

### 上下文

在第一轮完成基本 API + 基础看板 UI 后，需要根据 DESIGN.md 补齐缺失功能。

### 本轮 AI 辅助内容

- 提供 SQLAlchemy 模型设计和 FastAPI 依赖注入方案
- 提供 @dnd-kit 拖拽库的组件封装示例
- 提供 vitest mock fetch 的测试模板
- 提供 GitHub Actions CI 工作流模板

### 本轮人工判断与干预

1. **后端数据持久化**：AI 建议使用 SQLAlchemy，但初始方案过于复杂（引入了 Alembic 迁移、Service 层等），我决定保持 MVP 简洁：直接用 `create_all()` 初始化表，避免引入迁移工具。

2. **乐观锁设计**：AI 的版本号实现方案正确，但我在测试中补充了 `version_conflict_detection` 用例，确保 409 冲突返回被正确验证。

3. **前端拖拽实现**：AI 建议使用 `react-beautiful-dnd`，我改为 `@dnd-kit/core`（更新更活跃，API 更现代）。AI 初始方案把拖拽逻辑写在 App.tsx 里，我将其拆分为 TaskCard（draggable）和 TaskColumn（droppable）两个独立组件。

4. **API 客户端抽象**：AI 生成的 api.ts 模块解决了硬编码 API 地址问题，并增加环境变量支持（`VITE_API_BASE`）。

5. **测试完善**：AI 初始只生成了基础测试，我补充了：
   - 后端：`test_health_endpoint`、`test_version_conflict_detection`、`test_invalid_status_rejected`、`test_missing_team_returns_404`
   - 前端：`renders three columns`、`shows team create button` 测试

6. **CI/CD**：AI 生成的 workflow 文件基本可用，我调整了 `cache-dependency-path` 指向正确的 `package-lock.json` 路径。

7. **文档同步**：AI 更新 README 后，我检查并确认了所有命令在 Windows/Linux 上均可执行。

---

## 附二：测试来源说明

作业要求说明"哪些测试由 AI 生成，你做了哪些补充"，详见下表。

### 后端测试（共 7 个）

| 测试函数 | 来源 | 说明 |
|----------|:--:|------|
| `test_team_isolation_for_tasks` | AI | AI 生成了基础骨架（两个团队 + 一行断言），我调整了断言逻辑使其严格验证"B 团队看板为空" |
| `test_task_status_update_persists` | AI | AI 生成了思路框架，我补充了 version 参数和 `updated["status"]` 断言 |
| `test_list_teams_returns_created_teams` | AI | AI 生成，我补充了 `created_at` 字段存在性断言 |
| `test_health_endpoint` | 人工 | 完全由我新增，AI 未涉及 |
| `test_version_conflict_detection` | 人工 | 完全由我新增，验证乐观锁 409 冲突 |
| `test_invalid_status_rejected` | 人工 | 完全由我新增，验证非法状态 400 |
| `test_missing_team_returns_404` | 人工 | 完全由我新增，验证不存在的团队返回 404 |

### 前端测试（共 4 个）

| 测试函数 | 来源 | 说明 |
|----------|:--:|------|
| `renders the title` | 人工 | AI 生成了 mock fetch 框架，我在此基础上拆出独立用例 |
| `renders three columns` | 人工 | 完全由我新增，验证 todo / in progress / done 三列渲染 |
| `allows creating a task` | AI | AI 生成了核心逻辑，我修复了 mock URL 匹配问题和 DndContext DOM 结构适配 |
| `shows team create button` | 人工 | 完全由我新增，验证 + New Team 按钮和创建流程