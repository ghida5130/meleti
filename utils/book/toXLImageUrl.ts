// YES24 이미지 URL(.../L)을 고화질(XL) 사이즈로 변환
export function toXLImageUrl(url: string): string {
    return url.replace(/\/L$/, "/XL");
}
