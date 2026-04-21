export const formatPrice = (price) => {
    if (price === null || price === undefined) return "0";
    return new Intl.NumberFormat('uk-UA').format(price);
};

export const formatPhoneNumber = (phone) => {
    if (!phone) return "";
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^380(\d{2})(\d{3})(\d{2})(\d{2})$/);
    if (match) {
        return `+38 (0${match[1]}) ${match[2]}-${match[3]}-${match[4]}`;
    }
    return phone;
};

export const statusFormats = {
        "Packing": { 
            label: "Пакується", 
            classes: "bg-amber-100 text-amber-700 border-amber-200" 
        },
        "Shipping": { 
            label: "Доставка", 
            classes: "bg-blue-100 text-blue-700 border-blue-200" 
        },
        "Delivered": { 
            label: "Доставлено", 
            classes: "bg-cyan-100 text-cyan-700 border-cyan-200" 
        },
        "Completed": { 
            label: "Виконано", 
            classes: "bg-green-100 text-green-700 border-green-200" 
        },
        "Cancelled": { 
            label: "Скасовано", 
            classes: "bg-red-100 text-red-700 border-red-200" 
        }
};

export const paymentFormats = {
        "CashOnDelivery": "Оплата під час отримання товару",
        "OnlineCard": "Онлайн-оплата карткою"
};

export const deliveryFormats = {
        "Courier": "Кур'єр Нової Пошти",
        "Warehouse": "Самовивіз з Нової Пошти"
};

export const formatTTN = (value) => {
    const digits = value.replace(/\D/g, "");
    
    const trimmed = digits.substring(0, 14);
    
    const part1 = trimmed.substring(0, 2);
    const part2 = trimmed.substring(2, 6);
    const part3 = trimmed.substring(6, 10);
    const part4 = trimmed.substring(10, 14);

    let result = part1;
    if (part2) result += " " + part2;
    if (part3) result += " " + part3;
    if (part4) result += " " + part4;

    return result;
};