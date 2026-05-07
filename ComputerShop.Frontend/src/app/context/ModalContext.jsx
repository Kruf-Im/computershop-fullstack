import { createContext, useState, useContext, useRef, useCallback } from 'react';
import { AlertTriangle, Info, X } from 'lucide-react';

const ModalContext = createContext();

export function ModalProvider({ children }) {
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState({
        title: '',
        message: '',
        confirmText: 'ОК',
        cancelText: 'Скасувати',
        type: 'confirm',
        variant: 'danger',
    });

    const resolver = useRef(null);

    const showConfirm = useCallback((newOptions) => {
        return new Promise((resolve) => {
            setOptions({
                title: 'Підтвердження',
                confirmText: 'Так',
                cancelText: 'Скасувати',
                type: 'confirm',
                variant: 'danger',
                ...newOptions,
            });
            resolver.current = resolve;
            setIsOpen(true);
        });
    }, []);

    const handleConfirm = () => {
        setIsOpen(false);
        if (resolver.current) 
            resolver.current(true);
    };

    const handleCancel = () => {
        setIsOpen(false);
        if (resolver.current) 
            resolver.current(false);
    };

    return (
        <ModalContext.Provider value={{ showConfirm }}>
            {children}

            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                    <div 
                        className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="flex items-start gap-4">
                                <div className={`shrink-0 p-3 rounded-full ${options.variant === 'danger' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                    {options.variant === 'danger' ? <AlertTriangle size={24} /> : <Info size={24} />}
                                </div>
                                <div className="flex-1 mt-1">
                                    <h3 className="text-lg font-bold text-slate-900 leading-tight">
                                        {options.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                                        {options.message}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
                            {options.type === 'confirm' && (
                                <button
                                    onClick={handleCancel}
                                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer transition-all"
                                >
                                    {options.cancelText}
                                </button>
                            )}
                            <button
                                onClick={handleConfirm}
                                className={`px-4 py-2 text-sm font-bold text-white rounded-xl cursor-pointer transition-all shadow-sm ${
                                    options.variant === 'danger' 
                                        ? 'bg-red-600 hover:bg-red-700' 
                                        : 'bg-blue-600 hover:bg-blue-700'
                                }`}
                            >
                                {options.confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ModalContext.Provider>
    );
}

export const useConfirm = () => useContext(ModalContext);