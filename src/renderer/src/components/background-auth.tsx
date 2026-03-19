import type { ReactNode } from "react"

interface IBackgroundAuth {
    children: ReactNode
}

function BackgroundAuth(props: IBackgroundAuth) {
    const {children} = props;

    return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center px-6 relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
                <div className="absolute top-20 left-20 w-32 h-32 border border-blue-400/20 rotate-45 rounded-lg"></div>
                <div className="absolute bottom-32 right-32 w-24 h-24 border-2 border-cyan-400/20 rounded-full"></div>
                <div className="absolute top-1/3 right-1/4 w-20 h-20 border border-blue-300/15 rotate-12"></div>
                <div className="absolute bottom-1/4 left-1/4 w-16 h-16 bg-blue-500/10 rounded-lg rotate-45"></div>
                <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-blue-400/40 rounded-full animate-pulse"></div>
                <div className="absolute top-2/3 right-1/3 w-2 h-2 bg-cyan-400/40 rounded-full animate-pulse"></div>
                <div className="absolute bottom-1/3 left-2/3 w-1.5 h-1.5 bg-blue-300/40 rounded-full animate-pulse"></div>
            </div>

            <div className="z-50">
                {children}
            </div>
        </div>
    )
}

export default BackgroundAuth