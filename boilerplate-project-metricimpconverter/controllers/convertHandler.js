function ConvertHandler() {
  this.getNum = function(input) {
    const unitIndex = input.search(/[a-zA-Z]/);
    const numStr = unitIndex === -1 ? input : input.slice(0, unitIndex);

    if (!numStr) return 1;

    const parts = numStr.split('/');
    if (parts.length > 2) return 'invalid number';

    const num1 = Number(parts[0]);
    if (isNaN(num1) || parts[0].trim() === '') return 'invalid number';

    if (parts.length === 2) {
      const num2 = Number(parts[1]);
      if (isNaN(num2) || parts[1].trim() === '' || num2 === 0) return 'invalid number';
      return num1 / num2;
    }

    return num1;
  };

  this.getUnit = function(input) {
    const unitIndex = input.search(/[a-zA-Z]/);
    if (unitIndex === -1) return 'invalid unit';

    const rawUnit = input.slice(unitIndex).toLowerCase();
    const validUnits = ['gal', 'l', 'mi', 'km', 'lbs', 'kg'];

    if (!validUnits.includes(rawUnit)) return 'invalid unit';
    return rawUnit === 'l' ? 'L' : rawUnit;
  };

  this.getReturnUnit = function(initUnit) {
    const unitMap = {
      gal: 'L',
      L: 'gal',
      mi: 'km',
      km: 'mi',
      lbs: 'kg',
      kg: 'lbs'
    };
    return unitMap[initUnit];
  };

  this.spellOutUnit = function(unit) {
    const spellMap = {
      gal: 'gallons',
      L: 'liters',
      mi: 'miles',
      km: 'kilometers',
      lbs: 'pounds',
      kg: 'kilograms'
    };
    return spellMap[unit];
  };

  this.convert = function(initNum, initUnit) {
    const galToL = 3.78541;
    const lbsToKg = 0.453592;
    const miToKm = 1.60934;
    let result;

    switch (initUnit) {
      case 'gal':
        result = initNum * galToL;
        break;
      case 'L':
        result = initNum / galToL;
        break;
      case 'lbs':
        result = initNum * lbsToKg;
        break;
      case 'kg':
        result = initNum / lbsToKg;
        break;
      case 'mi':
        result = initNum * miToKm;
        break;
      case 'km':
        result = initNum / miToKm;
        break;
    }

    return Number(result.toFixed(5));
  };

  this.getString = function(initNum, initUnit, returnNum, returnUnit) {
    return `${initNum} ${this.spellOutUnit(initUnit)} converts to ${returnNum} ${this.spellOutUnit(returnUnit)}`;
  };
}

module.exports = ConvertHandler;
