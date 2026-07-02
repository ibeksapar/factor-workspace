export const initialProfileForm = {
    companyName: '',
    companyBin: '',
    companyBik: '',
    companyAccount: '',
    companyAddress: '',

    fio: '',
    phone: '',
    email: '',

    documentNumber: '',
    issueCountry: '',

    currentPassword: '',
    newPassword: '',
    newPasswordConfirm: '',
};

function normalizeText(value) {
    return String(value ?? '')
        .trim()
        .replace(/\s+/g, ' ');
}

function onlyDigits(value) {
    return String(value ?? '').replace(/\D/g, '');
}

function normalizeProfileValue(value) {
    return String(value ?? '').trim();
}

function normalizeDigitsValue(value) {
    return String(value ?? '').replace(/\D/g, '');
}

export function mapProfileFromApi(profile) {
    return {
        companyName:
            profile?.company_name ||
            profile?.companyName ||
            profile?.name ||
            '',

        companyBin:
            profile?.company_bin || profile?.companyBin || profile?.bin || '',

        companyBik:
            profile?.company_bik || profile?.companyBik || profile?.bik || '',

        companyAccount:
            profile?.company_account ||
            profile?.companyAccount ||
            profile?.accountNumber ||
            '',

        companyAddress:
            profile?.company_address ||
            profile?.companyAddress ||
            profile?.legalAddress ||
            '',

        fio: profile?.fio || profile?.personFio || '',
        phone: profile?.phone || profile?.personPhone || '',
        email: profile?.email || profile?.personEmail || '',

        documentNumber:
            profile?.document_number ||
            profile?.documentNumber ||
            profile?.personDocumentNumber ||
            '',

        issueCountry:
            profile?.issue_country ||
            profile?.issueCountry ||
            profile?.personIssueCountry ||
            '',

        currentPassword: '',
        newPassword: '',
        newPasswordConfirm: '',
    };
}

export function mapProfileFormToChangedApi(form, initialForm) {
    const payload = {};

    const comparableFields = [
        'companyName',
        'companyBik',
        'companyAccount',
        'companyAddress',
        'fio',
        'phone',
        'email',
        'documentNumber',
        'issueCountry',
    ];

    const fieldToApiKey = {
        companyName: 'company_name',
        companyBik: 'company_bik',
        companyAccount: 'company_account',
        companyAddress: 'company_address',
        fio: 'fio',
        phone: 'phone',
        email: 'email',
        documentNumber: 'personDocumentNumber',
        issueCountry: 'personIssueCountry',
    };

    comparableFields.forEach((field) => {
        const nextValue = normalizeProfileValue(form[field]);
        const prevValue = normalizeProfileValue(initialForm?.[field]);

        if (nextValue && nextValue !== prevValue) {
            payload[fieldToApiKey[field]] = nextValue;
        }
    });

    const nextCompanyBin = normalizeDigitsValue(form.companyBin);
    const prevCompanyBin = normalizeDigitsValue(initialForm?.companyBin);

    if (nextCompanyBin && nextCompanyBin !== prevCompanyBin) {
        payload.company_bin = nextCompanyBin;
    }

    const currentPassword = normalizeProfileValue(form.currentPassword);
    const newPassword = normalizeProfileValue(form.newPassword);
    const newPasswordConfirm = normalizeProfileValue(form.newPasswordConfirm);

    if (currentPassword || newPassword || newPasswordConfirm) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
        payload.newPasswordConfirm = newPasswordConfirm;
    }

    return payload;
}

export function validateProfileForm(form) {
    const errors = {};

    const companyName = normalizeText(form.companyName);
    const companyBin = onlyDigits(form.companyBin);
    const companyBik = normalizeText(form.companyBik);
    const companyAccount = normalizeText(form.companyAccount).toUpperCase();
    const companyAddress = normalizeText(form.companyAddress);

    const fio = normalizeText(form.fio);
    const phone = normalizeText(form.phone);
    const email = normalizeText(form.email);

    const documentNumber = normalizeText(form.documentNumber);
    const issueCountry = normalizeText(form.issueCountry);

    const currentPassword = normalizeText(form.currentPassword);
    const newPassword = normalizeText(form.newPassword);
    const newPasswordConfirm = normalizeText(form.newPasswordConfirm);

    const wantsPasswordChange =
        currentPassword || newPassword || newPasswordConfirm;

    if (companyName && (companyName.length < 2 || companyName.length > 100)) {
        errors.companyName = 'От 2 до 100 символов';
    }

    if (companyBin && !/^\d{12}$/.test(companyBin)) {
        errors.companyBin = 'БИН должен содержать 12 цифр';
    }

    if (companyBik && companyBik.length !== 8) {
        errors.companyBik = 'БИК должен содержать 8 символов';
    }

    if (companyAccount && companyAccount.length < 10) {
        errors.companyAccount = 'Некорректный расчетный счет';
    }

    if (
        companyAddress &&
        (companyAddress.length < 2 || companyAddress.length > 255)
    ) {
        errors.companyAddress = 'От 2 до 255 символов';
    }

    if (fio && (fio.length < 2 || fio.length > 100)) {
        errors.fio = 'От 2 до 100 символов';
    }

    if (phone && !/^\+?[0-9]{10,15}$/.test(phone)) {
        errors.phone = 'Некорректный номер телефона';
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = 'Некорректный email';
    }

    if (documentNumber && documentNumber.length > 50) {
        errors.documentNumber = 'Не больше 50 символов';
    }

    if (issueCountry && issueCountry.length > 100) {
        errors.issueCountry = 'Не больше 100 символов';
    }

    if (wantsPasswordChange) {
        if (!currentPassword) {
            errors.currentPassword = 'Введите текущий пароль';
        }

        if (!newPassword) {
            errors.newPassword = 'Введите новый пароль';
        } else if (newPassword.length < 6) {
            errors.newPassword = 'Минимум 6 символов';
        }

        if (!newPasswordConfirm) {
            errors.newPasswordConfirm = 'Повторите новый пароль';
        } else if (newPasswordConfirm !== newPassword) {
            errors.newPasswordConfirm = 'Пароли не совпадают';
        }
    }

    return errors;
}
