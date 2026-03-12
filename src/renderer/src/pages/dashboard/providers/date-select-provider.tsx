import React, { createContext, useContext, useState } from "react";

type DateContextType = {
    date: Date;
    setDate: (date: Date) => void;
};

const DateContext = createContext<DateContextType | undefined>(undefined);

export const DateProvider = ({ children }: { children: React.ReactNode }) => {
    const [date, setDate] = useState<Date>(new Date());

    return (
        <DateContext.Provider value={{ date, setDate }}>
            {children}
        </DateContext.Provider>
    );
};

export const useDate = () => {
    const context = useContext(DateContext);
    if (!context) {
        throw new Error("useDate must be used within DateProvider");
    }
    return context;
};