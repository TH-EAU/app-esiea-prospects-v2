import { createContext, type ReactNode,useContext } from "react";

import { Toaster,toaster } from "@/components/ui/toaster"

type ToastType = "success" | "error" | "info" | "warning";

interface ToastContextType {
    createToast: (type: ToastType, description: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {

    const createToast = (type: ToastType, description: string, title?: string) => {
        toaster.create({
            type,
            description,
            title,
        });
    };

    return (
        <>
            <Toaster />
            <ToastContext.Provider value={{ createToast }}>
                {children}
            </ToastContext.Provider>
        </>
    );
};

export const useToastContext = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToastContext must be used within a ToastProvider");
    }
    return context;
};
