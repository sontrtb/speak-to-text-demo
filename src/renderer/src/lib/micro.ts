function turnOnMicro() {
    const isAppMode = import.meta.env.VITE_MODE === "app"
    if(isAppMode) {
        window.micro.start()
    }
}

function turnOffMicro() {
    const isAppMode = import.meta.env.VITE_MODE === "app"
    if(isAppMode) {
        window.micro.stop()
    }
}

export {
    turnOnMicro,
    turnOffMicro
}