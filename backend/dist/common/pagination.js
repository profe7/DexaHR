"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readPageLimit = readPageLimit;
exports.readCursorId = readCursorId;
exports.makePage = makePage;
const app_error_1 = require("./errors/app-error");
function readPageLimit(value = '10') {
    if (typeof value !== 'string' ||
        !/^[1-9][0-9]*$/.test(value) ||
        Number(value) > 100) {
        throw new app_error_1.AppError('INVALID_PAGE_LIMIT');
    }
    return Number(value);
}
function readCursorId(value) {
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value)) {
        throw new app_error_1.AppError('INVALID_PAGE_CURSOR');
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id)) {
        throw new app_error_1.AppError('INVALID_PAGE_CURSOR');
    }
    return id;
}
function makePage(rows, limit, cursorFor) {
    const items = rows.slice(0, limit);
    const nextCursor = rows.length > limit ? cursorFor(rows[limit - 1]) : null;
    return { items, nextCursor };
}
//# sourceMappingURL=pagination.js.map