# CLAUDE.md

@读书笔记博客_PRD_正式说明文档.md
@读书笔记博客_实现方案_优化版.md

「书客」个人读书笔记博客：用户端只读浏览，单博主后台管理。当前为文档先行、代码未初始化，开始编码时按本文件与上述两份文档执行。

## 范围

- **做**：F01 笔记列表、F02 笔记详情、F03 按书聚合、F04 关于我、F05 登录、F06 仪表盘、F07 笔记增删改查（首期全 P0，两端都要真跑通）。
- **不做**：评论、点赞收藏、笔记权限、访客数据、题材分类、空间装扮（二期需求池，勿顺手加）。
- **定好的决策**：评分 1—5 分（不用阅读进度）、Markdown 正文、SQLite 单文件、单博主。

## 技术栈

Next.js 15 App Router + TypeScript + Tailwind CSS 3 + Prisma 6 + SQLite + Zod + Session(HttpOnly Cookie) + react-markdown + Recharts + Vitest/Playwright。不需要 better-sqlite3，Prisma 自带 SQLite 引擎。

## 目录

`prisma/`（schema.prisma、migrations、seed.ts）· `src/app/`（用户端页面、`admin/`、`api/`）· `src/components/{site,admin,ui}/` · `src/lib/`（db、auth、validation、books、notes、stats、api-response）· `src/middleware.ts` · `tests/e2e/` · `.env.example` · `Dockerfile` / `docker-compose.yml`。

## 编码硬规则

1. **分层**：页面只展示与取数；API 只收请求、鉴权、Zod 校验；业务逻辑放 `lib/`；不在页面拼 SQL。
2. **双锁鉴权**：用户端与公开接口只读 `status=published`；后台与所有写接口需登录。`middleware.ts` 在 Edge 运行时只查 Cookie 存在性，服务端页面与写接口必须再查 Session 有效性，不靠隐藏按钮做安全。
3. **书籍归一单一入口**：新增/编辑笔记必须在同一事务内先按「书名 + 作者」upsert `Book`，再写 `Note` 关联 `bookId`，禁止把书名当字符串直接写进笔记。
4. **命名与状态**：统一叫「书名」，状态只用 `published` / `draft`；DB 用 `snake_case`、TS 用 `camelCase`，Prisma `@map` 转换；SQLite 不支持原生 enum，状态用 `String` + Zod 约束。
5. **响应与错误**：统一 `{ data }` / `{ error: { code, message } }`；码值 `VALIDATION_ERROR`、`UNAUTHORIZED`、`NOT_FOUND`、`CONFLICT`；登录失败统一提示「账号或密码错误」；表单失败保留输入；空列表显示空状态。
6. **安全**：密码加盐哈希，Cookie 设 `HttpOnly`/`SameSite=Lax`，HTTPS 生产环境设 `COOKIE_SECURE=true`（本地 HTTP 设 false，否则登录态无法回传）；Markdown 禁用 `rehype-raw`（防 XSS），查询一律走 Prisma 参数化。
7. **响应式**：≥1024px 三列、768—1023px 两列、≤767px 单列 + 导航折叠；不靠双指缩放；后台触控区 ≥44×44px。

## 数据关系

`books` 1 : N `notes`（一本书多篇笔记，一篇笔记只属一本书，`notes.book_id` → `books.id`，`onDelete: Restrict`）；`books` 上 `@@unique([title, author])`；`notes` 有 `content`、`rating`(1—5)、`status`、`created_at`、`updated_at` 及索引 `@@index([bookId])`、`@@index([status, createdAt])`；`tags` + `note_tags` 多对多；`admins` + `sessions` 管登录；`profile` 存关于我。完整 Prisma 模型见实现方案第 5 节。

## 路由

页面：`/`、`/notes/[id]`、`/books`、`/books/[id]`、`/about`；`/admin/login`、`/admin`、`/admin/notes`、`/admin/notes/new`、`/admin/notes/[id]/edit`、`/admin/profile`。
API：`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`；`GET|POST /api/notes`、`GET|PUT|DELETE /api/notes/[id]`（草稿仅已登录可见）；`GET /api/books`、`GET /api/books/[id]`；`GET|PUT /api/profile`；`GET /api/stats`（需登录）。

## 命令

```bash
npm install && cp .env.example .env
npx prisma migrate dev --name init && npx prisma db seed
npm run dev    # http://localhost:3000
npm run build && npx playwright test
```

## 完成标准

E2E 跑通「登录→新增→首页→详情→按书聚合→编辑→删除」；同书笔记只在一个分组且篇数与书籍总数统计一致；草稿前台不可见、未登录访问后台与写接口被拦截；1440/768/375 逐页复核无横向滚动与遮挡；`.env` 与 `data/*.db` 已加入 `.gitignore`。
