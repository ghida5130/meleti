import { BufferGeometry, Float32BufferAttribute } from "three";

// 책등 모서리를 둥글게 깎는 반지름 (두께와 세로 길이에 대한 비율 중 작은 쪽을 사용)
const CORNER_RADIUS_PER_THICKNESS = 0.3;
const CORNER_RADIUS_PER_HEIGHT = 0.016;

// 둥근 모서리 하나를 나누는 면의 수
const CORNER_SEGMENTS = 6;

// 위에서 내려다본 책의 한 지점 (x: 두께 방향, z: 너비 방향)
type OutlinePoint = { x: number; z: number };

// 책등의 세로줄 하나 (normalX, normalZ: 그 줄에서 면이 향하는 방향)
type SpinePoint = OutlinePoint & { normalX: number; normalZ: number };

/**
 * 책등과 표지, 뒷면이 만나는 모서리만 둥근 책 도형을 생성
 * - 상자 도형과 같은 방향, 같은 재질 순서를 사용
 *   (0: 표지 +x, 1: 뒷면 -x, 2: 윗면, 3: 아랫면, 4: 책등 +z, 5: 책등 반대쪽 -z)
 * - 둥근 모서리는 책등에 포함하며, 책등 이미지는 정면에서 본 그대로 입힘
 * @param thickness 책 두께
 * @param height 책 세로 길이
 * @param width 책 가로 길이
 */
export function createBookGeometry(thickness: number, height: number, width: number): BufferGeometry {
    const halfThickness = thickness / 2;
    const halfHeight = height / 2;
    const halfWidth = width / 2;
    const radius = Math.min(thickness * CORNER_RADIUS_PER_THICKNESS, height * CORNER_RADIUS_PER_HEIGHT);

    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const geometry = new BufferGeometry();

    const addVertex = (point: OutlinePoint, y: number, normal: [number, number, number], u: number, v: number) => {
        positions.push(point.x, y, point.z);
        normals.push(...normal);
        uvs.push(u, v);
        return positions.length / 3 - 1;
    };

    // 옆면 하나 추가 (left, right: 바깥에서 마주 보았을 때 왼쪽, 오른쪽 세로줄)
    const addSideFace = (
        left: OutlinePoint,
        right: OutlinePoint,
        leftNormal: [number, number, number],
        rightNormal: [number, number, number],
        leftU: number,
        rightU: number
    ) => {
        const bottomLeft = addVertex(left, -halfHeight, leftNormal, leftU, 0);
        const bottomRight = addVertex(right, -halfHeight, rightNormal, rightU, 0);
        const topRight = addVertex(right, halfHeight, rightNormal, rightU, 1);
        const topLeft = addVertex(left, halfHeight, leftNormal, leftU, 1);
        indices.push(bottomLeft, bottomRight, topRight, bottomLeft, topRight, topLeft);
    };

    // 지금까지 추가한 면 중 아직 재질을 정하지 않은 면에 재질 번호 지정
    let groupStart = 0;
    const closeGroup = (materialIndex: number) => {
        geometry.addGroup(groupStart, indices.length - groupStart, materialIndex);
        groupStart = indices.length;
    };

    // 책등의 세로줄 (표지 쪽 모서리에서 뒷면 쪽 모서리까지)
    const spinePoints: SpinePoint[] = [];
    const cornerCenterZ = halfWidth - radius;
    [halfThickness - radius, -halfThickness + radius].forEach((cornerCenterX, cornerIndex) => {
        for (let segment = 0; segment <= CORNER_SEGMENTS; segment++) {
            const angle = ((cornerIndex + segment / CORNER_SEGMENTS) * Math.PI) / 2;
            const normalX = Math.cos(angle);
            const normalZ = Math.sin(angle);
            spinePoints.push({
                x: cornerCenterX + radius * normalX,
                z: cornerCenterZ + radius * normalZ,
                normalX,
                normalZ,
            });
        }
    });

    const coverSpineEdge = spinePoints[0];
    const backCoverSpineEdge = spinePoints[spinePoints.length - 1];
    const coverOuterEdge = { x: halfThickness, z: -halfWidth };
    const backCoverOuterEdge = { x: -halfThickness, z: -halfWidth };

    // 표지 (이미지 왼쪽 끝이 책등 쪽)
    addSideFace(coverSpineEdge, coverOuterEdge, [1, 0, 0], [1, 0, 0], 0, 1);
    closeGroup(0);

    // 뒷면 (이미지 오른쪽 끝이 책등 쪽)
    addSideFace(backCoverOuterEdge, backCoverSpineEdge, [-1, 0, 0], [-1, 0, 0], 0, 1);
    closeGroup(1);

    // 윗면, 아랫면 (책을 위에서 본 윤곽을 따라 부채꼴로 채움)
    const outline: OutlinePoint[] = [...spinePoints, backCoverOuterEdge, coverOuterEdge];
    const outlineU = (point: OutlinePoint) => point.x / thickness + 0.5;
    const outlineV = (point: OutlinePoint) => point.z / width + 0.5;

    const topVertices = outline.map((point) =>
        addVertex(point, halfHeight, [0, 1, 0], outlineU(point), 1 - outlineV(point))
    );
    for (let index = 1; index < topVertices.length - 1; index++) {
        indices.push(topVertices[0], topVertices[index + 1], topVertices[index]);
    }
    closeGroup(2);

    const bottomVertices = outline.map((point) =>
        addVertex(point, -halfHeight, [0, -1, 0], outlineU(point), outlineV(point))
    );
    for (let index = 1; index < bottomVertices.length - 1; index++) {
        indices.push(bottomVertices[0], bottomVertices[index], bottomVertices[index + 1]);
    }
    closeGroup(3);

    // 책등 (둥근 모서리 포함)
    for (let index = 0; index < spinePoints.length - 1; index++) {
        const right = spinePoints[index];
        const left = spinePoints[index + 1];
        addSideFace(
            left,
            right,
            [left.normalX, 0, left.normalZ],
            [right.normalX, 0, right.normalZ],
            outlineU(left),
            outlineU(right)
        );
    }
    closeGroup(4);

    // 책등 반대쪽 (종이가 보이는 면)
    addSideFace(coverOuterEdge, backCoverOuterEdge, [0, 0, -1], [0, 0, -1], 0, 1);
    closeGroup(5);

    geometry.setIndex(indices);
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
    return geometry;
}
