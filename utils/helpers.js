const moment = require('moment');

const formatPrice = (price) => {
  return new Intl.NumberFormat('uz-UZ').format(price) + ' so\'m';
};

const formatDate = (date) => {
  return moment(date).format('DD.MM.YYYY HH:mm');
};

const validatePhone = (phone) => {
  const cleanPhone = phone.replace(/\s/g, '');
  const patterns = [
    /^\+998[0-9]{9}$/,
    /^998[0-9]{9}$/,
    /^[0-9]{9}$/
  ];
  return patterns.some(pattern => pattern.test(cleanPhone));
};

const formatPhone = (phone) => {
  let clean = phone.replace(/\s/g, '');
  if (clean.length === 9) return `+998 ${clean.slice(0,2)} ${clean.slice(2,5)} ${clean.slice(5,7)} ${clean.slice(7,9)}`;
  if (clean.length === 12 && clean.startsWith('998')) return `+${clean.slice(0,3)} ${clean.slice(3,5)} ${clean.slice(5,8)} ${clean.slice(8,10)} ${clean.slice(10,12)}`;
  if (clean.length === 13 && clean.startsWith('+998')) return `${clean.slice(0,4)} ${clean.slice(4,6)} ${clean.slice(6,9)} ${clean.slice(9,11)} ${clean.slice(11,13)}`;
  return phone;
};

module.exports = { formatPrice, formatDate, validatePhone, formatPhone };