import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const AuthInput = ({ icon: Icon, type, placeholder, label, autoComplete = "one-time-code", required, error, ...props }) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';

    return (
        <div className="flex flex-col w-full">
            <label className="text-sm font-medium text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
                <input
                    type={isPassword && showPassword ? 'text' : type}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    className={`w-full p-3 border rounded-xl outline-none transition-colors 
                        ${error 
                            ? "border-red-400  focus:border-red-500 focus:ring-2 focus:ring-red-500/20" 
                            : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        }`}
                    {...props}
                />

                {isPassword && (
                    <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors cursor-pointer
                            ${error ? "text-red-400 hover:text-red-600" : "text-gray-400 hover:text-gray-600"}
                        `}
                    >
                        {!showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>

            {error && (
                <p className="text-red-500 text-xs font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1">
                    {error}
                </p>
            )}
        </div>
    );
};