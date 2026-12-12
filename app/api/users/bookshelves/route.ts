import { NextRequest, NextResponse } from "next/server";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { getDemoBookshelves } from "@/lib/demo/bookshelves";
import {
    BOOKSHELF_COUNT,
    BOOKSHELF_MATERIAL_COUNT,
    MAX_BOOKS_PER_SHELF,
    MAX_SHELF_COUNT,
    MAX_SHELF_INNER_WIDTH,
} from "@/utils/book/bookshelfLimits";

export interface BookshelfData {
    // 책장 재질 (0: 나무, 1: 흰색, 2: 투명)
    material: number;
    // 위에서부터 1단, 2단, 3단 / books: 왼쪽부터 꽂힌 순서대로의 YES24 상품번호 (itemId)
    shelves: { books: string[] }[];
}

// 요청으로 받은 책장 하나의 형식 검사
function isValidBookshelf(bookshelf: unknown): bookshelf is BookshelfData {
    if (!bookshelf || typeof bookshelf !== "object") return false;
    const { material, shelves } = bookshelf as Record<string, unknown>;

    if (!Number.isInteger(material) || (material as number) < 0 || (material as number) >= BOOKSHELF_MATERIAL_COUNT) {
        return false;
    }
    if (!Array.isArray(shelves) || shelves.length < 1 || shelves.length > MAX_SHELF_COUNT) return false;

    return shelves.every((shelf) => {
        if (!shelf || typeof shelf !== "object" || !Array.isArray(shelf.books)) return false;
        if (shelf.books.length > MAX_BOOKS_PER_SHELF) return false;
        return shelf.books.every((itemId: unknown) => typeof itemId === "string" && /^\d+$/.test(itemId));
    });
}

// 사용자 책장 목록 조회
// - req: 세션 쿠키
// res: 책장 목록 (저장한 적 없는 책장은 한 단짜리 빈 책장)
export async function GET(req: NextRequest) {
    try {
        const result = await verifySession(req);
        if (result instanceof Response) return result;
        if (result.isDemo) {
            return NextResponse.json(getDemoBookshelves(), { headers: { "Cache-Control": "no-store" } });
        }

        const bookshelvesRef = admin.firestore().collection("users").doc(result.uid).collection("bookshelves");
        const snapshot = await bookshelvesRef.get();

        const bookshelves: BookshelfData[] = [];
        for (let number = 1; number <= BOOKSHELF_COUNT; number++) {
            const data = snapshot.docs.find((doc) => doc.id === String(number))?.data();
            bookshelves.push({
                material: data?.material ?? 0,
                shelves: data?.shelves ?? [{ books: [] }],
            });
        }

        return NextResponse.json(bookshelves, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("사용자 책장 정보 불러오기 실패", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// 사용자 책장 전체 저장
// - req: 세션 쿠키, 책장 목록
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const result = await verifySession(req, true);
        if (result instanceof Response) return result;
        const { uid } = result;

        const { bookshelves } = await req.json();
        if (!Array.isArray(bookshelves) || bookshelves.length !== BOOKSHELF_COUNT || !bookshelves.every(isValidBookshelf)) {
            return NextResponse.json({ error: "책장 입력값이 올바르지 않습니다" }, { status: 400 });
        }

        // 한 책은 한 곳에만 꽂을 수 있음
        const allBookIds = bookshelves.flatMap((bookshelf) => bookshelf.shelves.flatMap((shelf) => shelf.books));
        if (new Set(allBookIds).size !== allBookIds.length) {
            return NextResponse.json({ error: "같은 책을 여러 곳에 꽂을 수 없습니다" }, { status: 400 });
        }

        // 서재에 있고 크기를 아는 책만, 단의 폭을 넘지 않게 꽂을 수 있음
        const db = admin.firestore();
        const userRef = db.collection("users").doc(uid);
        const librarySnapshot = await userRef.collection("library").get();
        const thicknessById = new Map<string, number>();
        librarySnapshot.docs.forEach((doc) => {
            const size = doc.data().size;
            if (size && size.width && size.height && size.thickness) thicknessById.set(doc.id, size.thickness);
        });

        for (const bookshelf of bookshelves) {
            for (const shelf of bookshelf.shelves) {
                if (!shelf.books.every((itemId) => thicknessById.has(itemId))) {
                    return NextResponse.json({ error: "책장에 꽂을 수 없는 책이 있습니다" }, { status: 400 });
                }
                const totalThickness = shelf.books.reduce((sum, itemId) => sum + (thicknessById.get(itemId) ?? 0), 0);
                if (totalThickness > MAX_SHELF_INNER_WIDTH) {
                    return NextResponse.json({ error: "한 단에 꽂을 수 있는 폭을 넘었습니다" }, { status: 400 });
                }
            }
        }

        const batch = db.batch();
        bookshelves.forEach((bookshelf, index) => {
            batch.set(userRef.collection("bookshelves").doc(String(index + 1)), {
                material: bookshelf.material,
                shelves: bookshelf.shelves.map((shelf) => ({ books: shelf.books })),
            });
        });
        await batch.commit();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("사용자 책장 저장 실패 : ", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
