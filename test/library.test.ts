import { getReadingRecordError, isReadingRecord, normalizeReadingRecord } from "@/lib/library/readingRecord";
import { addLibraryBook, deleteLibraryBook, getLibraryBook } from "@/lib/library/library";
import { placeBook, saveBookshelves } from "@/lib/bookshelves/bookshelves";
import { READING_STATUS, ReadingRecord } from "@/types/library";
import { Yes24ItemLookupType } from "@/types/yes24";

// 문서를 메모리에 담아 두는 Firestore 대역 (키: 문서 경로)
const mockDocs = new Map<string, Record<string, unknown>>();

jest.mock("@/lib/firebase/firebaseAdmin", () => {
    const toDoc = (path: string) => ({
        id: path.split("/").pop(),
        ref: { path },
        exists: mockDocs.has(path),
        data: () => mockDocs.get(path),
    });
    const collection = (path: string) => ({
        isCollection: true,
        path,
        doc: (id: string) => ({ path: `${path}/${id}`, get: async () => toDoc(`${path}/${id}`), collection: (name: string) => collection(`${path}/${id}/${name}`) }),
    });
    const transaction = {
        get: async (ref: { path: string; isCollection?: boolean }) =>
            ref.isCollection
                ? { docs: Array.from(mockDocs.keys()).filter((key) => key.startsWith(`${ref.path}/`)).map(toDoc) }
                : toDoc(ref.path),
        getAll: async (...refs: { path: string }[]) => refs.map((ref) => toDoc(ref.path)),
        set: (ref: { path: string }, data: Record<string, unknown>) => mockDocs.set(ref.path, data),
        update: (ref: { path: string }, data: Record<string, unknown>) =>
            mockDocs.set(ref.path, { ...mockDocs.get(ref.path), ...data }),
        delete: (ref: { path: string }) => mockDocs.delete(ref.path),
    };
    const firestore = () => ({
        collection,
        runTransaction: (run: (value: typeof transaction) => unknown) => run(transaction),
    });
    firestore.FieldValue = { serverTimestamp: () => "now" };
    return { admin: { firestore } };
});

const record: ReadingRecord = {
    status: READING_STATUS.finished,
    startedAt: "2026-12-01T00:00:00.000Z",
    finishedAt: "2026-12-20T00:00:00.000Z",
    readPage: 10,
};

describe("독서 기록 검사", () => {
    test("날짜를 모르는 읽은 책을 저장할 수 있다", () => {
        const unknownDates = { ...record, startedAt: null, finishedAt: null };
        expect(isReadingRecord(unknownDates)).toBe(true);
        expect(getReadingRecordError(unknownDates, 300)).toBeNull();
    });

    test.each([
        { ...record, status: "없는 상태" },
        { ...record, startedAt: "날짜 아님" },
        { ...record, finishedAt: undefined },
        { ...record, readPage: -1 },
        { ...record, readPage: 1.5 },
        null,
    ])("형식이 잘못된 기록은 거절한다 (%#)", (value) => {
        expect(isReadingRecord(value)).toBe(false);
    });

    test("상태에 맞지 않는 값은 저장하지 않는다", () => {
        expect(normalizeReadingRecord(record, 300).readPage).toBe(300);
        expect(normalizeReadingRecord({ ...record, status: READING_STATUS.stopped }, 300)).toMatchObject({
            finishedAt: null,
            readPage: 10,
        });
        expect(normalizeReadingRecord({ ...record, status: READING_STATUS.wish }, 300)).toMatchObject({
            startedAt: null,
            finishedAt: null,
            readPage: 0,
        });
    });

    test("시작한 날짜가 늦거나 전체 쪽수를 넘으면 이유를 알려 준다", () => {
        expect(getReadingRecordError({ ...record, startedAt: "2026-12-25T00:00:00.000Z" }, 300)).not.toBeNull();
        expect(getReadingRecordError({ ...record, readPage: 301 }, 300)).toContain("300쪽");
        expect(getReadingRecordError({ ...record, readPage: 301 }, 0)).toBeNull();
    });
});

describe("서재 저장", () => {
    const size = { width: 100, height: 200, thickness: 20 };

    beforeEach(() => {
        mockDocs.clear();
        mockDocs.set("users/a/library/1", { size });
        mockDocs.set("users/a/library/2", { size });
        mockDocs.set("users/a/bookshelves/1", { material: 2, shelves: [{ books: ["1", "2"] }, { books: [] }] });
        mockDocs.set("users/b/library/1", { size });
        mockDocs.set("users/b/bookshelves/1", { material: 0, shelves: [{ books: ["1"] }] });
    });

    test("삭제한 책은 내 책장에서만 빠진다", async () => {
        expect(await deleteLibraryBook("a", "1")).toBe(true);

        expect(mockDocs.has("users/a/library/1")).toBe(false);
        expect(mockDocs.get("users/a/bookshelves/1")).toEqual({ material: 2, shelves: [{ books: ["2"] }, { books: [] }] });
        expect(mockDocs.has("users/b/library/1")).toBe(true);
        expect(mockDocs.get("users/b/bookshelves/1")).toEqual({ material: 0, shelves: [{ books: ["1"] }] });
        expect(await deleteLibraryBook("a", "1")).toBe(false);
    });

    test("삭제한 책이 남아 있는 책장은 저장할 수 없다", async () => {
        await deleteLibraryBook("a", "1");
        expect(await saveBookshelves("a", [{ material: 0, shelves: [{ books: ["1"] }] }])).not.toBeNull();
        expect(await saveBookshelves("a", [{ material: 0, shelves: [{ books: ["2"] }] }])).toBeNull();
    });

    test("두께는 책등 비율로 계산하고 같은 책은 한 번만 추가한다", async () => {
        const book = { itemId: 3, title: "책", isbn13: null, cover: "표지", pages: 300, size: { ...size, thickness: 99 } };

        expect(await addLibraryBook("a", book as Yes24ItemLookupType, 0.1, record)).toBe(true);
        expect(mockDocs.get("users/a/library/3")).toMatchObject({ totalPages: 300, size: { thickness: 20 } });
        expect(await addLibraryBook("a", book as Yes24ItemLookupType, 0.1, record)).toBe(false);
    });

    describe("책장에 바로 꽂기", () => {
        const newBook = {
            itemId: 9,
            title: "새 책",
            isbn13: null,
            cover: "표지",
            pages: 300,
            size: { ...size, thickness: null },
        } as Yes24ItemLookupType;
        const input = { itemId: "9", spineRatio: 0.1, bookshelfIndex: 0, shelfIndex: 0 };

        test("서재에 없는 책은 읽고 싶은 책으로 추가하고 단의 맨 오른쪽에 꽂는다", async () => {
            expect(await placeBook("a", newBook, input)).toBeNull();
            expect(mockDocs.get("users/a/library/9")).toMatchObject({ status: READING_STATUS.wish, size: { thickness: 20 } });
            expect(mockDocs.get("users/a/bookshelves/1")).toEqual({
                material: 2,
                shelves: [{ books: ["1", "2", "9"] }, { books: [] }],
            });
            expect(await placeBook("a", newBook, { ...input, bookshelfIndex: 1 })).toContain("이미");
        });

        test("서재에 있는 책은 기록을 그대로 두고, 저장한 적 없는 책장에도 꽂는다", async () => {
            mockDocs.set("users/a/library/9", { status: READING_STATUS.finished, size });
            expect(await placeBook("a", newBook, { ...input, bookshelfIndex: 2 })).toBeNull();
            expect(mockDocs.get("users/a/library/9")).toEqual({ status: READING_STATUS.finished, size });
            expect(mockDocs.get("users/a/bookshelves/3")).toEqual({ material: 0, shelves: [{ books: ["9"] }] });
        });

        test("꽂을 수 없으면 서재에도 추가하지 않는다", async () => {
            mockDocs.set("users/a/library/1", { size: { ...size, thickness: 420 } });
            expect(await placeBook("a", newBook, input)).toContain("자리가 없습니다");
            expect(await placeBook("a", newBook, { ...input, shelfIndex: 2 })).not.toBeNull();
            const unknownSize = { ...newBook, size: { width: null, height: null, thickness: null } };
            expect(await placeBook("a", unknownSize, { ...input, shelfIndex: 1 })).toContain("크기를 알 수 없어");
            expect(mockDocs.has("users/a/library/9")).toBe(false);
        });

        test("책등 이미지가 없는 책은 쪽수로 두께를 추정해 꽂고 저장할 수 있다", async () => {
            expect(await placeBook("a", newBook, { ...input, spineRatio: null, shelfIndex: 1 })).toBeNull();
            // 저장은 추정값이 아닌 "두께 없음"으로 하고, 조회할 때 계산
            expect(mockDocs.get("users/a/library/9")).toMatchObject({ size: { thickness: null } });
            const book = await getLibraryBook("a", "9");
            expect(book?.size.thickness).toBeCloseTo(15.9);
            expect(book?.isThicknessEstimated).toBe(true);
            expect(await saveBookshelves("a", [{ material: 0, shelves: [{ books: ["9"] }] }])).toBeNull();
        });
    });
});
