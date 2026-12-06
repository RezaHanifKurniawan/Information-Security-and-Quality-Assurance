const chai = require('chai');
let assert = chai.assert;
const ConvertHandler = require('../controllers/convertHandler.js');

let convertHandler = new ConvertHandler();

suite('Unit Tests', function () {
  test('Whole number input', function (done) {
    assert.strictEqual(convertHandler.getNum('32L'), 32);
    done();
  });

  test('Decimal number input', function (done) {
    assert.strictEqual(convertHandler.getNum('3.2L'), 3.2);
    done();
  });

  test('Fractional input', function (done) {
    assert.strictEqual(convertHandler.getNum('1/2L'), 0.5);
    done();
  });

  test('Fractional input with a decimal', function (done) {
    assert.strictEqual(convertHandler.getNum('2.5/5L'), 0.5);
    done();
  });

  test('Error on a double-fraction', function (done) {
    assert.strictEqual(convertHandler.getNum('3/2/3L'), 'invalid number');
    done();
  });

  test('Default to a numerical input of 1 when no numerical input is provided', function (done) {
    assert.strictEqual(convertHandler.getNum('L'), 1);
    done();
  });

  test('Read each valid input unit', function (done) {
    const inputs = ['gal', 'l', 'mi', 'km', 'lbs', 'kg', 'GAL', 'L', 'MI', 'KM', 'LBS', 'KG'];
    const expected = ['gal', 'L', 'mi', 'km', 'lbs', 'kg', 'gal', 'L', 'mi', 'km', 'lbs', 'kg'];
    inputs.forEach((el, i) => {
      assert.strictEqual(convertHandler.getUnit(el), expected[i]);
    });
    done();
  });

  test('Return an error for an invalid input unit', function (done) {
    assert.strictEqual(convertHandler.getUnit('32g'), 'invalid unit');
    done();
  });

  test('Return the correct return unit for each valid input unit', function (done) {
    const inputs = ['gal', 'L', 'mi', 'km', 'lbs', 'kg'];
    const expected = ['L', 'gal', 'km', 'mi', 'kg', 'lbs'];
    inputs.forEach((el, i) => {
      assert.strictEqual(convertHandler.getReturnUnit(el), expected[i]);
    });
    done();
  });

  test('Return the spelled-out string unit for each valid input unit', function (done) {
    const inputs = ['gal', 'L', 'mi', 'km', 'lbs', 'kg'];
    const expected = ['gallons', 'liters', 'miles', 'kilometers', 'pounds', 'kilograms'];
    inputs.forEach((el, i) => {
      assert.strictEqual(convertHandler.spellOutUnit(el), expected[i]);
    });
    done();
  });

  test('Convert gal to L', function (done) {
    assert.approximately(convertHandler.convert(1, 'gal'), 3.78541, 0.1);
    done();
  });

  test('Convert L to gal', function (done) {
    assert.approximately(convertHandler.convert(1, 'L'), 0.26417, 0.1);
    done();
  });

  test('Convert mi to km', function (done) {
    assert.approximately(convertHandler.convert(1, 'mi'), 1.60934, 0.1);
    done();
  });

  test('Convert km to mi', function (done) {
    assert.approximately(convertHandler.convert(1, 'km'), 0.62137, 0.1);
    done();
  });

  test('Convert lbs to kg', function (done) {
    assert.approximately(convertHandler.convert(1, 'lbs'), 0.45359, 0.1);
    done();
  });

  test('Convert kg to lbs', function (done) {
    assert.approximately(convertHandler.convert(1, 'kg'), 2.20462, 0.1);
    done();
  });
});
