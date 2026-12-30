import { PrismaClient } from "@prisma/client";
import { scryptSync, randomBytes } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "shuke2026";

  const existingAdmin = await prisma.admin.findUnique({ where: { username } });
  if (!existingAdmin) {
    await prisma.admin.create({
      data: { username, passwordHash: hashPassword(password) },
    });
    console.log(`Created admin: ${username}`);
  } else {
    console.log(`Admin already exists: ${username}`);
  }

  await prisma.profile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      displayName: "书客博主",
      bio: "一个把读书心得慢慢攒起来的人。喜欢在通勤路上翻几页书，周末坐下来把零碎想法整理成笔记。",
      readingPreferences: "文学、历史、认知科学，偶尔也读一本很薄的随笔。",
      contact: "hello@shuke.example",
    },
  });

  const seedBooks = [
    {
      title: "活着",
      author: "余华",
      notes: [
        {
          title: "把苦难写得平静",
          rating: 5,
          tags: ["文学", "苦难", "生命力"],
          content:
            "## 读后不一\n\n余华的叙述几乎不带情绪，越是平静，越让人喘不过气。福贵一辈子失去所有人，却仍然还能和老牛在田里说话。\n\n> 人是为活着本身而活着的，而不是为活着之外的任何事物所活着。\n\n这段我在通勤地铁上读到，抬头看了很久窗外。",
          daysAgo: 18,
        },
        {
          title: "二刷：那些重复的句子",
          rating: 5,
          tags: ["文学", "重读"],
          content:
            "第二遍读，注意到很多反复出现的短句。它们像鼓点一样推着人往前走，不给你煽情的时间，反而让悲伤更扎实。",
          daysAgo: 5,
        },
      ],
    },
    {
      title: "人类简史",
      author: "尤瓦尔·赫拉利",
      notes: [
        {
          title: "想象是协作的地基",
          rating: 4,
          tags: ["历史", "认知"],
          content:
            "## 虚构的力量\n\n一百个人互不认识，却都能相信同一个故事，于是能一起修神庙、签合同、建国家。作者把这件事讲得很清楚：不是聪明让人成群，是共同相信的虚构让人成群。\n\n读的时候总忍不住想，今天公司里的愿景和流程，何尝不是另一种「想象」。",
          daysAgo: 32,
        },
      ],
    },
    {
      title: "被讨厌的勇气",
      author: "岸见一郎 / 古贺史健",
      notes: [
        {
          title: "课题分离，不是冷漠",
          rating: 4,
          tags: ["心理", "关系"],
          content:
            "## 分清是谁的事\n\n「别人怎么看我」是别人的课题，「我怎么选」才是我的课题。一开始觉得这话说得太硬，后来发现它其实是在替人卸担子。\n\n- 不替别人做决定\n- 也不让别人替自己背责任\n- 认可欲求少一点，日子会松快很多",
          daysAgo: 11,
        },
        {
          title: "关于「当下」的一段摘记",
          rating: 3,
          tags: ["心理", "摘记"],
          content: "书里把「人生不是一条线，而是无数个当下的点」讲得很有画面感。留个记号，以后重读时再对照。",
          daysAgo: 2,
        },
      ],
    },
  ];

  for (const item of seedBooks) {
    const book = await prisma.book.upsert({
      where: { title_author: { title: item.title, author: item.author } },
      update: {},
      create: { title: item.title, author: item.author },
    });

    for (const note of item.notes) {
      const existing = await prisma.note.findFirst({
        where: { bookId: book.id, title: note.title },
      });
      if (existing) continue;

      const tagIds = [];
      for (const name of note.tags) {
        const tag = await prisma.tag.upsert({
          where: { name },
          update: {},
          create: { name },
        });
        tagIds.push(tag.id);
      }

      await prisma.note.create({
        data: {
          bookId: book.id,
          title: note.title,
          content: note.content,
          rating: note.rating,
          status: "published",
          createdAt: new Date(Date.now() - note.daysAgo * 86400_000),
          tags: {
            create: tagIds.map((id) => ({ tag: { connect: { id } } })),
          },
        },
      });
    }
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
