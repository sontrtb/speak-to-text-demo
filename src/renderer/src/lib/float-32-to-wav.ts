const SAMPLE_RATE = 16000

/** Chuyển Float32Array (PCM từ VAD) sang file WAV có header, phát được và gửi transcribe được */
function float32ToWavFile(float32: Float32Array, sampleRate = SAMPLE_RATE): File {
    const numChannels = 1
    const bitsPerSample = 16
    const bytesPerSample = bitsPerSample / 8
    const dataLength = float32.length * bytesPerSample
    const buffer = new ArrayBuffer(44 + dataLength)
    const view = new DataView(buffer)
    let offset = 0

    const write = (bytes: string) => {
        for (let i = 0; i < bytes.length; i++) view.setUint8(offset++, bytes.charCodeAt(i))
    }
    const writeU32 = (v: number) => {
        view.setUint32(offset, v, true)
        offset += 4
    }
    const writeU16 = (v: number) => {
        view.setUint16(offset, v, true)
        offset += 2
    }

    write("RIFF")
    writeU32(36 + dataLength)
    write("WAVE")
    write("fmt ")
    writeU32(16)
    writeU16(1) // PCM
    writeU16(numChannels)
    writeU32(sampleRate)
    writeU32(sampleRate * numChannels * bytesPerSample)
    writeU16(numChannels * bytesPerSample)
    writeU16(bitsPerSample)
    write("data")
    writeU32(dataLength)

    const int16 = new Int16Array(buffer, 44, float32.length)
    for (let i = 0; i < float32.length; i++) {
        const s = Math.max(-1, Math.min(1, float32[i]))
        int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
    }

    return new File([buffer], "audio.wav", { type: "audio/wav" })
}

export default float32ToWavFile