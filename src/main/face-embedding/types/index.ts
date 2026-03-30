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
    embedding: number[]
    userName: string
    lastSeen: number
    /** Nếu true, TTL dùng GUEST_CACHE_TTL và không gia hạn lastSeen khi khớp lại. */
    isGuest?: boolean
}

export interface IUserDataFaceSearch {
    userName: string,
    fullName?: string;
}

export interface IFaceSearchRes {
    status: boolean;
    data?: {
        account: IUserDataFaceSearch
    }
}

export type OnNewFaceDetected = (result: IUserDataFaceSearch, embedding?: number[]) => void | Promise<void>;