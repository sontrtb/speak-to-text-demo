import { useEffect, useRef, useState, useCallback, useImperativeHandle } from 'react'
import Webcam from "react-webcam";
import * as tf from "@tensorflow/tfjs";
import type { FaceLandmarksDetector } from "@tensorflow-models/face-landmarks-detection";
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import '@mediapipe/face_mesh';
import drawMesh from '@/lib/drawMesh';
import { calculateEAR } from './func-handle';
import { getFaceDetector } from '@/lib/faceDetector';

export interface IFaceDetectionRef {
    getImageFace: () => Promise<File | null>
}

export interface IFaceDetection {
    ref?: React.ForwardedRef<IFaceDetectionRef>;
    onChecked?: (checked: boolean) => void
}

function FaceDetection(props: IFaceDetection) {
    const {
        ref,
        onChecked
    } = props

    const webcamRef = useRef<Webcam>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const detectorRef = useRef<FaceLandmarksDetector | null>(null);
    const animationRef = useRef<number | null>(null);

    const [blinked, setBlinked] = useState<boolean>(false);
    const [isCameraReady, setIsCameraReady] = useState<boolean>(false);

    useEffect(() => {
        onChecked?.(blinked);
    }, [blinked, onChecked]);

    useImperativeHandle(ref, () => ({
        getImageFace: async (): Promise<File | null> => {
            const video = webcamRef.current?.video;
            if (!video || !detectorRef.current) return null;

            const faces = await detectorRef.current.estimateFaces(video);
            if (faces.length === 0) return null;

            const keypoints = faces[0].keypoints;
            const xs = keypoints.map(p => p.x);
            const ys = keypoints.map(p => p.y);

            const padding = 30;
            const minX = Math.max(0, Math.min(...xs) - padding);
            const minY = Math.max(0, Math.min(...ys) - padding);
            const maxX = Math.min(video.videoWidth, Math.max(...xs) + padding);
            const maxY = Math.min(video.videoHeight, Math.max(...ys) + padding);

            const faceWidth = maxX - minX;
            const faceHeight = maxY - minY;

            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = faceWidth;
            tempCanvas.height = faceHeight;
            const ctx = tempCanvas.getContext("2d");
            if (!ctx) return null;

            ctx.drawImage(video, minX, minY, faceWidth, faceHeight, 0, 0, faceWidth, faceHeight);

            return new Promise((resolve) => {
                tempCanvas.toBlob((blob) => {
                    if (!blob) return resolve(null);
                    const file = new File([blob], "face.jpg", { type: "image/jpeg" });
                    resolve(file);
                }, "image/jpeg", 0.95);
            });
        }
    }), []);

    const initModels = useCallback(async () => {
        await tf.ready();
        tf.env().set('WEBGL_FORCE_F16_TEXTURES', true);

        detectorRef.current = await getFaceDetector();

        detectFrame();
    }, []);

    const detectFrame = useCallback(async () => {
        if (!webcamRef.current?.video || !canvasRef.current || !detectorRef.current) {
            animationRef.current = requestAnimationFrame(detectFrame);
            return;
        }

        const video = webcamRef.current.video;
        if (video.readyState !== 4) {
            if (isCameraReady) {
                setIsCameraReady(false);
            }
            animationRef.current = requestAnimationFrame(detectFrame);
            return;
        }
        if (!isCameraReady) {
            setIsCameraReady(true);
        }

        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;
        if (canvasRef.current.width !== videoWidth || canvasRef.current.height !== videoHeight) {
            canvasRef.current.width = videoWidth;
            canvasRef.current.height = videoHeight;
        }

        try {
            const faces = await detectorRef.current.estimateFaces(video);

            if (faces.length > 0) {
                const currentlyBlinking = calculateEAR(faces[0].keypoints);
                if (currentlyBlinking) {
                    setBlinked(true);
                }
            } else {
                setBlinked(false)
            }

            drawMesh(faces, canvasRef.current);
        } catch (error) {
            console.error("Detection error:", error);
        }

        animationRef.current = requestAnimationFrame(detectFrame);
    }, [isCameraReady]);

    // Khởi tạo và dọn dẹp
    useEffect(() => {
        initModels();

        // Dọn dẹp khi component unmount
        return () => {
            detectorRef.current = null;

            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [initModels]);

    return (
        <div className='relative w-fit rounded-2xl overflow-hidden'>
            <Webcam
                ref={webcamRef}
                audio={false}
                style={{
                    width: 720,
                    height: 540
                }}
                videoConstraints={{
                    width: 720,
                    height: 540,
                    facingMode: "user"
                }}
            />
            <canvas
                ref={canvasRef}
                className='absolute z-10 left-0 top-0'
            />

            {!isCameraReady && (
                <div className='absolute inset-0 z-20 flex items-center justify-center bg-black/50'>
                    <p className='text-sm font-medium text-white'>Đang tải camera...</p>
                </div>
            )}

            <div className='absolute z-10 bottom-2 w-full flex justify-center'>
                <div className='bg-card/70 p-2 rounded-lg mx-auto'>
                    <p className='font-semibold text-text'>
                        {
                            !blinked && <span>Vui lòng chớp mắt</span>
                        }
                    </p>
                </div>
            </div>
        </div>
    )
}

export default FaceDetection