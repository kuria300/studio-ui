const number = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

export const ksh = (amount: number) => `KSh\u00a0${number.format(amount)}`;
