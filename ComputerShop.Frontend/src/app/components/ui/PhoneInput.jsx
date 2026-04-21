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
        <div className="flex flex-col gap-1.5 w-full">
            <label className="text-sm font-medium text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
                <input
                    type="text"
                    name={name}
                    value={formatDisplay(value)}
                    onChange={handleChange}
                    placeholder="+38(0__)___-__-__"
                    className={`w-full px-4 py-2.5 border rounded-xl outline-none transition-all 
                        ${error 
                            ? "border-red-500 bg-red-50 focus:border-red-600" 
                            : "border-gray-300 focus:border-blue-500 shadow-sm"
                        }`}
                    {...props}
                />
            </div>

            {error && (
                <span className="text-xs text-red-500 font-medium ml-1 animate-in fade-in slide-in-from-top-1">
                    {error}
                </span>
            )}
        </div>
    );
};