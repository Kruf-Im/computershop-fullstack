import React from 'react';

export const PhoneInput = ({ label, value, onChange, error, required, name, ...props }) => {
    const formatDisplay = (val) => {
        if (!val) return "+38(";
        const digits = val.replace(/\D/g, "");
        let res = "+";
        if (digits.length > 0) res += digits.slice(0, 2);
        if (digits.length > 2) res += "(" + digits.slice(2, 5);
        if (digits.length > 5) res += ")" + digits.slice(5, 8);
        if (digits.length > 8) res += "-" + digits.slice(8, 10);
        if (digits.length > 10) res += "-" + digits.slice(10, 12);
        return res;
    };

    const handleChange = (e) => {
        const inputVal = e.target.value;
        const onlyDigits = inputVal.replace(/\D/g, "");
        
        if (onlyDigits.length <= 12) {
            onChange({
                target: {
                    name: name,
                    value: onlyDigits
                }
            });
        }
    };

    return (
        <div className="flex flex-col w-full">
            {label && (
                <label className="text-sm font-medium text-slate-700 mb-1.5">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <div className="relative">
                <input
                    type="text"
                    name={name}
                    value={formatDisplay(value)}
                    onChange={handleChange}
                    placeholder="+38(0__)___-__-__"
                    className={`w-full p-3 border rounded-xl outline-none transition-colors 
                        ${error 
                            ? "border-red-400  focus:border-red-500 focus:ring-2 focus:ring-red-500/20" 
                            : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        }`}
                    {...props}
                />
            </div>

            {error && (
                <p className="text-red-500 text-xs font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1">
                    {error}
                </p>
            )}
        </div>
    );
};