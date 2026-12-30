# 书客 · 读书笔记博客

以「书籍」为单位归档读书心得的个人站点：用户端只读浏览（首页笔记列表、笔记详情、书籍分类聚合、关于我），单博主管理后台（登录、仪表盘、笔记增删改查、关于我维护）。

## 本地启动

```bash
npm install
cp .env.example .env      # 修改 ADMIN_PASSWORD 与 SESSION_SECRET
npm run db:setup          # 迁移 + 种子数据（管理员 admin / shuke2026）
npm run dev               # http://localhost:3000
```

后台入口：`http://localhost:3000/admin/login`，默认账号 `admin`，默认密码见 `.env`（首次登录后请修改）。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 开发模式 |
| `npm run build && npm run start` | 生产构建与启动 |
| `npm run db:setup` | 初始化迁移并灌入示例数据 |
| `npm run db:migrate` | 创建新迁移 |
| `npm run db:deploy` | 生产环境执行迁移 |
| `npm run db:studio` | 可视化查看数据库 |

## 文档

- `读书笔记博客_PRD_正式说明文档.md` — 产品需求与验收标准
- `读书笔记博客_实现方案_优化版.md` — 技术方案与部署说明
- `读书笔记博客_整体实现思路.md` — 通俗版思路导读
- `CLAUDE.md` — 面向 AI 编码助手的项目约定

## 部署

单机 Docker Compose：配置 `.env` 中的 `SESSION_SECRET` 与 `ADMIN_PASSWORD` 后执行 `docker compose up -d --build`。SQLite 数据库文件位于 `./data/blog.db`，建议每日 `.backup` 快照并保留 14 天。
