import type { IMeeting } from "@/apis/meeting";
import React, { createContext, useContext } from "react";

type MeetingContextType = {
    meeting: IMeeting;
};

const MeetingContext = createContext<MeetingContextType | undefined>(undefined);

export const MeetingProvider = ({ children, meeting }: { children: React.ReactNode, meeting: IMeeting }) => {
    return (
        <MeetingContext.Provider value={{ meeting }}>
            {children}
        </MeetingContext.Provider>
    );
};

export const useMeeting = () => {
    const context = useContext(MeetingContext);
    if (!context) {
        throw new Error("useDate must be used within DateProvider");
    }
    return context;
};