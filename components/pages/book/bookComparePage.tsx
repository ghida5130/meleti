import { notFound } from "next/navigation";
import { fetchYes24Book, isYes24ItemId } from "@/lib/api/fetchYes24Book";

// components
import BookCompare from "@/components/book/compare/bookCompare";

export default async function BookComparePage({ itemIdPair }: { itemIdPair: string }) {
    const [itemId1, itemId2] = itemIdPair.split("_");
    if (!isYes24ItemId(itemId1) || !isYes24ItemId(itemId2)) notFound();

    const [book1, book2] = await Promise.all([fetchYes24Book(itemId1), fetchYes24Book(itemId2)]);
    if (!book1 || !book2) notFound();

    return <BookCompare book1={book1} book2={book2} />;
}
