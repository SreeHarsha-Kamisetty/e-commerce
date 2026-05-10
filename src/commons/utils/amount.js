const Dinero = require("dinero.js");
const { STANDARD_FRACTION } = require("../commons/constants");

function Amount({ cent_amount, currency = "INR", fraction = STANDARD_FRACTION }) {
  const precisionFromFraction = amount_fraction => Math.floor(Math.log10(amount_fraction));

  const centAmount = Number(Number(cent_amount).toFixed(precisionFromFraction(fraction)));

  const dineroAmount = Dinero({
    amount: centAmount,
    precision: precisionFromFraction(fraction),
    currency
  }).convertPrecision(precisionFromFraction(fraction));

  const toJSON = () => {
    return {
      cent_amount: dineroAmount.getAmount(),
      fraction: 10 ** dineroAmount.getPrecision(),
      currency: dineroAmount.getCurrency()
    };
  };

  const toObject = () => dineroAmount;

  const add = supplement => {
    const amount = dineroAmount.add(supplement.toObject());
    return Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
  };

  const increaseByPercentage = percentage => {
    const amount = dineroAmount.multiply(percentage / 100);
    const percentageAmount = Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
    return add(percentageAmount);
  };

  const subtract = other => {
    const amount = dineroAmount.subtract(other.toObject());
    return Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
  };

  const multiply = multiplier => {
    const amount = dineroAmount.multiply(multiplier);
    return Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
  };

  const modifyDecimalPlace = decimalPlace => {
    const amount = dineroAmount.convertPrecision(decimalPlace);
    return Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
  };

  const divide = divider => {
    const amount = dineroAmount.divide(divider);
    return Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
  };

  const getDecimalPlace = () => dineroAmount.getPrecision();

  const convertPrecision = (precision, rounding = "HALF_AWAY_FROM_ZERO") => {
    const amount = dineroAmount.convertPrecision(precision, rounding);
    return Amount({
      cent_amount: amount.getAmount(),
      fraction: 10 ** amount.getPrecision(),
      currency: amount.getCurrency()
    });
  };

  const asNumeric = (
    precision = precisionFromFraction(fraction),
    rounding = "HALF_AWAY_FROM_ZERO"
  ) => dineroAmount.toRoundedUnit(precision, rounding);

  const equalTo = other => dineroAmount.equalsTo(other.toObject());

  return {
    add,
    subtract,
    toJSON,
    toObject,
    multiply,
    increaseByPercentage,
    modifyDecimalPlace,
    getDecimalPlace,
    divide,
    asNumeric,
    convertPrecision,
    equalTo
  };
}

module.exports = Amount;
