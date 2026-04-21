export const pluralizeReviews = (count) => {
    if (count % 10 === 1 && count % 100 !== 11) return "відгук";
    if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return "відгуки";
    return "відгуків";
};

export const pluralizeProducts = (count) => {
    if (count % 10 === 1 && count % 100 !== 11) return "товар";
    if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return "товари";
    return "товарів";
}