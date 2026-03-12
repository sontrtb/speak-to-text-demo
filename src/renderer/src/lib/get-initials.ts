function getInitials(name: string): string {
    if (!name) return "";

    const words = name.trim().split(/\s+/);

    return words
        .slice(0, 3)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
}

export default getInitials