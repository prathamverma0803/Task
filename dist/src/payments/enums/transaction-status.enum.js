"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionStatus = void 0;
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["INITIATED"] = "INITIATED";
    TransactionStatus["PROCESSING"] = "PROCESSING";
    TransactionStatus["AUTHORIZED"] = "AUTHORIZED";
    TransactionStatus["CAPTURED"] = "CAPTURED";
    TransactionStatus["FAILED"] = "FAILED";
    TransactionStatus["RETRYING"] = "RETRYING";
})(TransactionStatus || (exports.TransactionStatus = TransactionStatus = {}));
//# sourceMappingURL=transaction-status.enum.js.map