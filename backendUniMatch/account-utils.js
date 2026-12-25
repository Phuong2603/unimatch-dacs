const ROLES_BY_ACCOUNT_TYPE = Object.freeze({
    student: Object.freeze(['student']),
    landlord: Object.freeze(['landlord']),
    both: Object.freeze(['student', 'landlord'])
});

function rolesForAccountType(accountType) {
    if (typeof accountType !== 'string' ||
        !Object.prototype.hasOwnProperty.call(ROLES_BY_ACCOUNT_TYPE, accountType)) {
        return null;
    }
    return [...ROLES_BY_ACCOUNT_TYPE[accountType]];
}

module.exports = { rolesForAccountType };
