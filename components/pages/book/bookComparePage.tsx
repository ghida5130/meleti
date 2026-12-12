import { notFound } from "next/navigation";
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";

// components
import CompareBook3DViewer from "@/components/book/viewer/compareBook3DViewer";
import BookInfo from "@/components/book/compare/bookInfo";

export default async function BookComparePage({ itemIdPair }: { itemIdPair: string }) {
    const [itemId1, itemId2] = itemIdPair.split("_");

    const [res1, res2] = await Promise.all([
        // 첫번째 도서
        fetch(`${process.env.SERVER_BASE_URL}/api/books/yes24/lookup?itemId=${itemId1}`, {
            next: { revalidate: 0 },
        }),
        // 두번째 도서
        fetch(`${process.env.SERVER_BASE_URL}/api/books/yes24/lookup?itemId=${itemId2}`, {
            next: { revalidate: 0 },
        }),
    ]);
    if (!res1.ok || !res2.ok) notFound();

    const book1 = (await res1.json()) as Yes24ItemLookupType;
    const book2 = (await res2.json()) as Yes24ItemLookupType;

    return (
        <div>
            <CompareBook3DViewer book1={book1} book2={book2} />
            <BookInfo book1={book1} book2={book2} />
        </div>
    );
}
