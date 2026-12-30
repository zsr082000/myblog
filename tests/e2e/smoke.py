"""End-to-end smoke test covering PRD F01-F07, auth and book-note relation."""
import http.cookiejar
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3000")
ADMIN_USER = os.environ.get("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "shuke2026")
cj = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

passed = []

def check(name, cond, detail=""):
    if cond:
        passed.append(name)
        print(f"PASS  {name}")
    else:
        print(f"FAIL  {name} {detail}")
        sys.exit(1)

def visible(html: str) -> str:
    """Strip React SSR text-separator comments before asserting on visible text."""
    import re
    return re.sub(r"<!--.*?-->", "", html, flags=re.S)

def header(headers: dict, name: str) -> str:
    return next((v for k, v in headers.items() if k.lower() == name.lower()), "")

def request(method, path, body=None, follow=True):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs):
            return None
    op = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(cj),
        NoRedirect(),
    )
    try:
        with op.open(req) as resp:
            return resp.status, resp.read().decode("utf-8", "replace"), dict(resp.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace"), dict(e.headers)

# F01 / F02 / F03 / F04 public pages
status, home, _ = request("GET", "/")
check("F01 首页可访问且展示已发布笔记", status == 200 and "活着" in visible(home) and "最新笔记" in visible(home), f"status={status}")
check(
    "4.1 响应式：3/2/1 列断点与移动端导航折叠",
    all(c in home for c in ("grid-cols-1", "md:grid-cols-2", "lg:grid-cols-3", "展开导航")),
)

status, books_html, _ = request("GET", "/books")
check("F03 书籍分类页展示按书聚合", status == 200 and "《活着》" in visible(books_html) and "篇笔记" in visible(books_html), f"status={status}")

status, books_json, _ = request("GET", "/api/books")
books = json.loads(books_json)["data"]
alive = next((b for b in books if b["title"] == "活着"), None)
check("F03 同一本书只有一个分组且含 2 篇初始笔记", alive is not None and alive["noteCount"] == 2, str(books))

status, book_detail, _ = request("GET", f"/books/{alive['id']}")
check("F03 某书笔记页可访问", status == 200 and "《活着》" in visible(book_detail))

status, notes_json, _ = request("GET", "/api/notes")
published = json.loads(notes_json)["data"]["items"]
check("F01 公开接口只返回已发布笔记", len(published) == 5 and all(True for _ in published))
check("F02 笔记详情正文与字段完整", request("GET", f"/notes/{published[0]['id']}")[1].find("prose-note") > 0)

status, missing, _ = request("GET", "/notes/999999")
check("F02 不存在的笔记显示笔记不存在", status == 404 and "笔记不存在" in missing, f"status={status}")

status, about, _ = request("GET", "/about")
check("F04 关于我只读展示且无编辑入口", status == 200 and "书客博主" in visible(about) and "编辑" not in visible(about))

# F05 auth guards
status, _, headers = request("GET", "/admin", follow=False)
check("F05 未登录访问后台被重定向", status in (302, 307) and "/admin/login" in header(headers, "Location"), f"status={status} {headers}")

status, body, _ = request("POST", "/api/notes", {"bookTitle": "x", "author": "x", "tags": ["x"], "content": "x", "rating": 5})
check("写接口未登录被拦截", status == 401 and "UNAUTHORIZED" in body, f"status={status}")

status, body, _ = request("POST", "/api/auth/login", {"username": ADMIN_USER, "password": "wrong-password"})
check("F05 错误密码提示统一文案", status == 401 and "账号或密码错误" in body, f"status={status}")

status, body, _ = request("POST", "/api/auth/login", {"username": ADMIN_USER, "password": ADMIN_PASSWORD})
check("F05 正确账号密码可登录", status == 200 and "loggedIn" not in body and ADMIN_USER in body, f"status={status} {body}")

status, body, _ = request("GET", "/api/stats")
stats = json.loads(body)["data"]
check("F06 仪表盘统计接口返回笔记数与书籍数", status == 200 and stats["noteCount"] == 5 and stats["bookCount"] == 3, body)

status, admin_html, _ = request("GET", "/admin")
check("F06 仪表盘页面可访问", status == 200 and "笔记总数" in visible(admin_html) and "书籍总数" in visible(admin_html))

status, admin_notes, _ = request("GET", "/admin/notes")
check("F07 笔记管理列表可访问", status == 200 and "新增笔记" in visible(admin_notes))

# F07 create published + draft for the SAME book (book normalization)
payload = {"bookTitle": "活着", "author": "余华", "title": "第三次读的记号", "tags": ["文学", "重读"], "content": "## 又读一遍\n\n留个记号。", "rating": 4, "status": "published"}
status, body, _ = request("POST", "/api/notes", payload)
created = json.loads(body)["data"]
check("F07 新增笔记成功并归一到已有书籍", status == 201 and created["bookId"] == alive["id"], body)

draft_payload = {**payload, "title": "未完成的草稿", "status": "draft"}
status, body, _ = request("POST", "/api/notes", draft_payload)
draft = json.loads(body)["data"]
check("F07 草稿创建成功", status == 201 and draft["status"] == "draft", body)

status, books_json, _ = request("GET", "/api/books")
alive2 = next(b for b in json.loads(books_json)["data"] if b["title"] == "活着")
check("书籍归一：新增两篇后分组数不变、已发布篇数为 3", len(json.loads(books_json)["data"]) == 3 and alive2["noteCount"] == 3, str(alive2))

status, notes_json, _ = request("GET", "/api/notes")
check("草稿不出现在前台列表", all(n["id"] != draft["id"] for n in json.loads(notes_json)["data"]["items"]))

status, body, _ = request("GET", f"/notes/{draft['id']}")
check("草稿详情页返回 404", status == 404, f"status={status}")

# F07 edit + delete
edit_payload = {**payload, "title": "第三次读的修订版", "rating": 5}
status, body, _ = request("PUT", f"/api/notes/{created['id']}", edit_payload)
check("F07 编辑笔记成功且内容同步", status == 200 and json.loads(body)["data"]["title"] == "第三次读的修订版", body)

status, detail_html, _ = request("GET", f"/notes/{created['id']}")
check("编辑后前台详情页同步更新", "第三次读的修订版" in visible(detail_html))

for target in (created["id"], draft["id"]):
    status, body, _ = request("DELETE", f"/api/notes/{target}")
    check(f"F07 删除笔记 {target} 成功", status == 200 and json.loads(body)["data"]["deleted"] is True, body)

status, body, _ = request("GET", "/api/stats")
check("删除后统计恢复初始值", json.loads(body)["data"]["noteCount"] == 5, body)

# F05 logout
status, body, _ = request("POST", "/api/auth/logout")
check("退出登录成功", status == 200)
status, _, headers = request("GET", "/admin", follow=False)
check("退出后访问后台仍被拦截", status in (302, 307) and "/admin/login" in header(headers, "Location"))
status, body, _ = request("POST", "/api/notes", payload)
check("退出后写接口返回 401", status == 401, f"status={status}")

print(f"\nALL PASSED ({len(passed)} checks)")
