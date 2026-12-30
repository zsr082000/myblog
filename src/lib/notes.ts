import { prisma } from "@/lib/db";
import { upsertBookByTitleAuthor } from "@/lib/books";
import type { z } from "zod";
import type { noteInputSchema } from "@/lib/validation";

export type NoteInput = z.infer<typeof noteInputSchema>;
const PAGE_SIZE = 10;

export async function listPublishedNotes(page = 1) {
  const safePage = Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1);
  const where = { status: "published" };
  const [total, items] = await Promise.all([
    prisma.note.count({ where }),
    prisma.note.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { book: true, tags: { include: { tag: true } } },
    }),
  ]);
  return { items, total, page: safePage, totalPages: Math.ceil(total / PAGE_SIZE) };
}

export async function getNoteForVisitor(id: number) {
  return prisma.note.findFirst({
    where: { id, status: "published" },
    include: { book: true, tags: { include: { tag: true } } },
  });
}

export async function getNoteForAdmin(id: number) {
  return prisma.note.findUnique({
    where: { id },
    include: { book: true, tags: { include: { tag: true } } },
  });
}

export async function listBooksWithCounts(publishedOnly = true) {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      notes: {
        where: publishedOnly ? { status: "published" } : undefined,
        select: { id: true, rating: true },
      },
    },
  });

  return books
    .map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      noteCount: book.notes.length,
      avgRating: book.notes.length
        ? Number(
            (
              book.notes.reduce((sum, n) => sum + n.rating, 0) / book.notes.length
            ).toFixed(1)
          )
        : null,
    }))
    .filter((b) => !publishedOnly || b.noteCount > 0)
    .sort((a, b) => b.noteCount - a.noteCount || a.title.localeCompare(b.title));
}

export async function listNotesByBook(bookId: number) {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) return null;
  const items = await prisma.note.findMany({
    where: { bookId, status: "published" },
    orderBy: { createdAt: "desc" },
    include: { book: true, tags: { include: { tag: true } } },
  });
  return { book, items };
}

export async function listAdminNotes(query = "", page = 1) {
  const safePage = Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1);
  const q = query.trim();
  const where = q
    ? {
        OR: [
          { book: { title: { contains: q } } },
          { book: { author: { contains: q } } },
          { title: { contains: q } },
        ],
      }
    : {};

  const [total, items] = await Promise.all([
    prisma.note.count({ where }),
    prisma.note.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { book: true, tags: { include: { tag: true } } },
    }),
  ]);
  return { items, total, page: safePage, totalPages: Math.ceil(total / PAGE_SIZE), q };
}

async function connectTags(tx: Parameters<typeof upsertBookByTitleAuthor>[0], names: string[]) {
  const tagIds: number[] = [];
  for (const name of names) {
    const tag = await tx.tag.upsert({ where: { name }, update: {}, create: { name } });
    tagIds.push(tag.id);
  }
  return tagIds;
}

export async function createNote(input: NoteInput) {
  return prisma.$transaction(async (tx) => {
    const book = await upsertBookByTitleAuthor(tx, input.bookTitle, input.author);
    const tagIds = await connectTags(tx, input.tags);
    return tx.note.create({
      data: {
        bookId: book.id,
        title: input.title || null,
        content: input.content,
        rating: input.rating,
        status: input.status,
        tags: { create: tagIds.map((id) => ({ tag: { connect: { id } } })) },
      },
      include: { book: true, tags: { include: { tag: true } } },
    });
  });
}

export async function updateNote(id: number, input: NoteInput) {
  return prisma.$transaction(async (tx) => {
    const book = await upsertBookByTitleAuthor(tx, input.bookTitle, input.author);
    const tagIds = await connectTags(tx, input.tags);
    return tx.note.update({
      where: { id },
      data: {
        bookId: book.id,
        title: input.title || null,
        content: input.content,
        rating: input.rating,
        status: input.status,
        tags: {
          deleteMany: {},
          create: tagIds.map((id) => ({ tag: { connect: { id } } })),
        },
      },
      include: { book: true, tags: { include: { tag: true } } },
    });
  });
}
