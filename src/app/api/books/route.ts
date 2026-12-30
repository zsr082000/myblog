import { listBooksWithCounts } from "@/lib/notes";
import { handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    return ok(await listBooksWithCounts(true));
  } catch (error) {
    return handleApiError(error);
  }
}
