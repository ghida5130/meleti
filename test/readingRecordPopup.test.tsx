import { fireEvent, render, screen } from "@testing-library/react";
import { startOfDay } from "date-fns";
import ReadingRecordPopup from "@/components/book/popup/readingRecordPopup";
import { READING_STATUS, ReadingRecord } from "@/types/library";

function renderPopup(initialRecord?: ReadingRecord) {
    const onSubmit = jest.fn();
    render(
        <ReadingRecordPopup
            heading="기록"
            bookTitle="책"
            initialRecord={initialRecord}
            submitLabel="저장"
            isPending={false}
            onSubmit={onSubmit}
            onClose={jest.fn()}
        />
    );
    return onSubmit;
}

test("새로 추가하는 읽은 책은 시작일을 비우고 완독일을 오늘로 저장한다", () => {
    const onSubmit = renderPopup();
    fireEvent.click(screen.getByText(READING_STATUS.finished));
    fireEvent.click(screen.getByText("저장"));

    expect(onSubmit).toHaveBeenCalledWith({
        status: READING_STATUS.finished,
        startedAt: null,
        finishedAt: startOfDay(new Date()).toISOString(),
        readPage: 0,
    });
});

test("완독일을 모르면 비워서 저장한다", () => {
    const onSubmit = renderPopup({
        status: READING_STATUS.finished,
        startedAt: null,
        finishedAt: "2026-01-05T03:00:00.000Z",
        readPage: 300,
    });
    fireEvent.click(screen.getAllByText("날짜 모름")[1]);
    fireEvent.click(screen.getByText("저장"));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ finishedAt: null }));
});

test("중단한 책은 숫자로 된 읽은 쪽수를 저장한다", () => {
    const onSubmit = renderPopup();
    fireEvent.click(screen.getByText(READING_STATUS.stopped));
    fireEvent.change(screen.getByLabelText("읽은 쪽수"), { target: { value: "12a0쪽" } });
    fireEvent.click(screen.getByText("저장"));

    expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ status: READING_STATUS.stopped, readPage: 120, finishedAt: null })
    );
});
