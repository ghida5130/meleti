"use client";

import { useMemo } from "react";
import { Shape } from "three";

// 신용카드 실제 크기 (ISO/IEC 7810 ID-1, 단위: mm)
export const CREDIT_CARD_SIZE = { long: 85.6, short: 53.98, thickness: 0.76, cornerRadius: 3.18 };

// 모서리가 둥근 사각형 (가운데가 원점)
function createCardShape(width: number, height: number, radius: number): Shape {
    const right = width / 2;
    const top = height / 2;
    const shape = new Shape();
    shape.absarc(right - radius, top - radius, radius, 0, Math.PI / 2);
    shape.absarc(-right + radius, top - radius, radius, Math.PI / 2, Math.PI);
    shape.absarc(-right + radius, -top + radius, radius, Math.PI, Math.PI * 1.5);
    shape.absarc(right - radius, -top + radius, radius, Math.PI * 1.5, Math.PI * 2);
    return shape;
}

// 책 크기를 가늠하기 위한 신용카드 (Canvas 안에서 사용)
// - 카드의 단위는 mm이므로 책과 같은 배율(scale)을 곱해 표시
// - 긴 변을 세로로 세우고 앞면이 +x를 향함
export default function CreditCardMesh({ scale }: { scale: number }) {
    const shape = useMemo(() => createCardShape(CREDIT_CARD_SIZE.short, CREDIT_CARD_SIZE.long, CREDIT_CARD_SIZE.cornerRadius), []);

    return (
        <group scale={scale} rotation={[0, Math.PI / 2, 0]}>
            <mesh castShadow>
                <extrudeGeometry args={[shape, { depth: CREDIT_CARD_SIZE.thickness, bevelEnabled: false }]} />
                <meshStandardMaterial color="#4a5a6a" />
            </mesh>
            {/* 카드 칩 */}
            <mesh position={[0, CREDIT_CARD_SIZE.long / 2 - 20, CREDIT_CARD_SIZE.thickness + 0.3]}>
                <planeGeometry args={[9, 12]} />
                <meshStandardMaterial color="#d8b970" />
            </mesh>
            {/* 카드 번호 자리 */}
            {[0, 1, 2, 3].map((index) => (
                <mesh key={index} position={[8, 6 - index * 12, CREDIT_CARD_SIZE.thickness + 0.3]}>
                    <planeGeometry args={[2.4, 9]} />
                    <meshStandardMaterial color="#aeb9c4" />
                </mesh>
            ))}
        </group>
    );
}
