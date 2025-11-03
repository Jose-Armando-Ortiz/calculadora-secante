// Test para verificar que el regex fix funciona correctamente
const test1 = 'e^x-3x';
const test2 = 'x^2+5';
const test3 = '2^x-8';
const test4 = '(x+1)^2';

function prepareExpression(expr) {
  let result = expr.replace(
    /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
    (_match, base, exponent) => `pow(${base}, ${exponent})`
  );
  return result;
}

console.log('Test 1 - e^x-3x:');
console.log('  Input: ', test1);
console.log('  Output:', prepareExpression(test1));
console.log('  Expected: pow(e, x)-3*x');
console.log();

console.log('Test 2 - x^2+5:');
console.log('  Input: ', test2);
console.log('  Output:', prepareExpression(test2));
console.log('  Expected: pow(x, 2)+5');
console.log();

console.log('Test 3 - 2^x-8:');
console.log('  Input: ', test3);
console.log('  Output:', prepareExpression(test3));
console.log('  Expected: pow(2, x)-8');
console.log();

console.log('Test 4 - (x+1)^2:');
console.log('  Input: ', test4);
console.log('  Output:', prepareExpression(test4));
console.log('  Expected: pow((x+1), 2)');
