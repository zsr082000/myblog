import type { Prisma } from "@prisma/client";

type DbClient = Prisma.TransactionClient;

/** 按「书名 + 作者」归一书籍：同一本书在库中只保留一条记录 */
export async function upsertBookByTitleAuthor(
  tx: DbClient,
  title: string,
  author: string
) {
  return tx.book.upsert({
    where: { title_author: { title, author } },
    create: { title, author },
    update: {},
  });
}
