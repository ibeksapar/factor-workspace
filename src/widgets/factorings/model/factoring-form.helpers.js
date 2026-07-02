export const initialCreateFactoringForm = {
  leadId: '',
  debSumm: '',
  debCurrency: 'KZT',
  currency: 'KZT',
};

export function normalizeNumber(value) {
  const normalizedValue = String(value ?? '')
    .replace(',', '.')
    .trim();

  return Number(normalizedValue);
}

export function createEditForm(factoring) {
  return {
    debSumm: factoring?.deb_summ ?? '',
    debCurrency: factoring?.deb_currency || 'KZT',
    currency: factoring?.currency || 'KZT',
  };
}

export function validateCreateFactoringForm(_, selectedLead) {
  const errors = {};

  if (!selectedLead) {
    errors.lead = 'Выберите лид';
    return errors;
  }

  const debSumm = Number(getLeadDebSumm(selectedLead));

  if (!Number.isFinite(debSumm) || debSumm < 0) {
    errors.debSumm = 'У выбранного лида некорректная дебиторская сумма';
  }

  if (!getLeadDebCurrency(selectedLead)) {
    errors.debCurrency = 'У выбранного лида не указана валюта';
  }

  return errors;
}

export function mapCreateFactoringFormToApi(_, selectedLead) {
  const debSumm = Number(getLeadDebSumm(selectedLead));
  const debCurrency = getLeadDebCurrency(selectedLead);

  return {
    lead_id: getLeadId(selectedLead),
    debSumm,
    debCurrency,
    currency: debCurrency,
  };
}

export function normalizeLeadsResponse(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.results)) {
    return response.results;
  }

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  return [];
}

export function getLeadId(lead) {
  return lead?.id || lead?._id || lead?.lead_id || '';
}

export function getCargoLabel(lead) {
  const cargo = lead?.cargo || lead?.cargo_name;

  if (!cargo) {
    return 'Не указан';
  }

  if (typeof cargo === 'string') {
    return cargo;
  }

  if (typeof cargo === 'object') {
    return cargo.name || cargo.title || cargo.description || 'Не указан';
  }

  return String(cargo);
}

export function getForwarderLabel(lead) {
  const forwarder = lead?.forwarder;

  if (!forwarder) {
    return '';
  }

  if (typeof forwarder === 'string') {
    return forwarder;
  }

  if (typeof forwarder === 'object') {
    return (
      forwarder.company_name || forwarder.companyName || forwarder.name || ''
    );
  }

  return String(forwarder);
}

export function getLeadOptionLabel(option) {
  const id = getLeadId(option);

  if (!option) {
    return '';
  }

  if (typeof option.label === 'string') {
    return option.label;
  }

  if (typeof option.title === 'string') {
    return option.title;
  }

  if (typeof option.route === 'string') {
    return option.route;
  }

  const cargoLabel = getCargoLabel(option);

  if (cargoLabel && cargoLabel !== 'Не указан') {
    return cargoLabel;
  }

  return id || '';
}

export function getLeadDebSumm(lead) {
  return lead?.summ ?? lead?.price ?? lead?.price_value ?? '';
}

export function getLeadDebCurrency(lead) {
  return lead?.currency || 'KZT';
}
