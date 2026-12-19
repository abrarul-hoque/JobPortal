
const parseJobDate = (value) => {
    if (!value || typeof value !== "string") {
        return null;
    }

    const dateString = value.trim();

    let year;
    let month;
    let day;

    // DD/MM/YYYY
    const dmy = dateString.match(
        /^(\d{2})\/(\d{2})\/(\d{4})$/
    );

    // YYYY-MM-DD
    const ymd = dateString.match(
        /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (dmy) {
        [, day, month, year] = dmy;
    } else if (ymd) {
        [, year, month, day] = ymd;
    } else {
        return null;
    }

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (
        date.getFullYear() !== Number(year) ||
        date.getMonth() !== Number(month) - 1 ||
        date.getDate() !== Number(day)
    ) {
        return null;
    }

    return {
        year: Number(year),
        month: Number(month),
        day: Number(day),
        iso: `${year}-${month}-${day}`,
        date,
    };
};

// Convert supported formats into YYYY-MM-DD
const normalizeJobDate = (value) => {
    const parsed = parseJobDate(value);
    return parsed ? parsed.iso : null;
};

// Check whether a deadline has expired.
// Deadline remains valid until 11:59:59.999 PM.
const isDeadlineExpired = (value) => {
    const parsed = parseJobDate(value);

    if (!parsed) return true;

    const deadline = new Date(
        parsed.year,
        parsed.month - 1,
        parsed.day,
        23, 59, 59, 999
    );

    return deadline < new Date();
};

module.exports = {
    parseJobDate,
    normalizeJobDate,
    isDeadlineExpired,
};
