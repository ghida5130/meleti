import { StaticImageData } from "next/image";

export interface RecordBoxProps {
    imageSrc: StaticImageData;
    imageAlt: string;
    title: string;
    data: string;
}
