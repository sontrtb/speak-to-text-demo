export interface IDetectionData {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    score: number;
}

export interface IFacesCrops {
    filename: string,
    score: number,
    box: {
        x1: number,
        y1: number,
        x2: number,
        y2: number
    },
    buffer: Buffer
}

export interface ICacheFace {
    lastSeen: number
}