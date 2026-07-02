export function normalizeLocationValue(value) {
    if (value === null || value === undefined) {
        return '';
    }

    if (typeof value === 'string') {
        return value.trim();
    }

    if (typeof value === 'number') {
        return String(value);
    }

    if (typeof value === 'object') {
        const preferredKeys = [
            'city',
            'address',
            'name',
            'title',
            'label',
            'value',
            'fullAddress',
            'formatted_address',
            'location',
        ];

        for (const key of preferredKeys) {
            if (typeof value[key] === 'string' && value[key].trim()) {
                return value[key].trim();
            }
        }

        return Object.values(value)
            .filter((item) => typeof item === 'string' && item.trim())
            .join(', ');
    }

    return '';
}
