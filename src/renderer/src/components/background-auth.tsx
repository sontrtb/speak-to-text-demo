import type { ReactNode } from "react"

interface IBackgroundAuth {
    children: ReactNode
}

function BackgroundAuth(props: IBackgroundAuth) {
    const { children } = props;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-white flex items-center justify-center px-6 relative overflow-hidden">
            
            <div className="absolute inset-0 overflow-hidden">
                {/* Glow blobs */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/30 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-300/30 rounded-full blur-3xl"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-300/20 rounded-full blur-3xl"></div>

                {/* Grid */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.08)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

                {/* Shapes */}
                <div className="absolute top-20 left-20 w-32 h-32 border border-blue-300/40 rotate-45 rounded-lg"></div>
                <div className="absolute bottom-32 right-32 w-24 h-24 border-2 border-cyan-300/40 rounded-full"></div>
                <div className="absolute top-1/3 right-1/4 w-20 h-20 border border-blue-200/30 rotate-12"></div>
                <div className="absolute bottom-1/4 left-1/4 w-16 h-16 bg-blue-300/20 rounded-lg rotate-45"></div>

                {/* Particles */}
                <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-blue-400/60 rounded-full animate-pulse"></div>
                <div className="absolute top-2/3 right-1/3 w-2 h-2 bg-cyan-400/60 rounded-full animate-pulse"></div>
                <div className="absolute bottom-1/3 left-2/3 w-1.5 h-1.5 bg-blue-300/60 rounded-full animate-pulse"></div>
            </div>

            <div className="z-50">
                {children}
            </div>
        </div>
    );
}

export default BackgroundAuth