import type { Keypoint } from "@tensorflow-models/face-landmarks-detection";

const calculateEAR = (landmarks: Keypoint[]) => {
    const leftEye = landmarks.filter(l => l.name === 'leftEye');
    const rightEye = landmarks.filter(l => l.name === 'rightEye');

    if (leftEye.length < 6 || rightEye.length < 6) return 1;

    const leftEAR = getEyeOpenRatio(leftEye);
    const rightEAR = getEyeOpenRatio(rightEye);

    return ((leftEAR + rightEAR) / 2) < 0.2;
};

const getEyeOpenRatio = (eyePoints: Keypoint[]): number => {
    const topY = Math.min(...eyePoints.map(p => p.y));
    const bottomY = Math.max(...eyePoints.map(p => p.y));
    const height = bottomY - topY;

    const leftX = Math.min(...eyePoints.map(p => p.x));
    const rightX = Math.max(...eyePoints.map(p => p.x));
    const width = rightX - leftX;

    return height / width;
};

export {
    calculateEAR,
}