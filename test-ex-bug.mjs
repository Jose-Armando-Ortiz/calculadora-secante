// Test específico para el bug reportado: e^x-3x
// Este test verifica directamente la función prepareFunctionExpression

function prepareFunctionExpression(expr) {
  let result = expr.trim();

  // Reemplazar constantes
  result = result.replace(/\bpi\b/gi, 'PI');
  result = result.replace(/\be\b(?!\w)/gi, 'E'); // Solo 'e' aislada, no 'exp'

  // Reemplazar operador ^ por pow() usando callback
  result = result.replace(
    /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
    (_match, base, exponent) => `pow(${base}, ${exponent})`
  );

  // Agregar multiplicación implícita
  result = result.replace(/(\d)([a-zA-Z])/g, '$1*$2');
  result = result.replace(/\)(\d|[a-zA-Z])/g, ')*$1');
  result = result.replace(/(\d|\w)\(/g, '$1*(');

  return result;
}


console.log('🧪 Probando prepareFunctionExpression con el caso que fallaba: e^x-3x\n');

// Test 1: e^x-3x (el que fallaba)
const expr1 = 'e^x-3x';
const result1 = prepareFunctionExpression(expr1);
console.log('Test 1: e^x-3x');
console.log('  Input: ', expr1);
console.log('  Output:', result1);
console.log('  Esperado: pow(E, x)-3*x');
console.log('  Status:', result1 === 'pow(E, x)-3*x' ? '✅ CORRECTO' : '❌ INCORRECTO');
console.log();

// Test 2: exp(x)-3x (el que siempre funcionó)
const expr2 = 'exp(x)-3x';
const result2 = prepareFunctionExpression(expr2);
console.log('Test 2: exp(x)-3x');
console.log('  Input: ', expr2);
console.log('  Output:', result2);
console.log('  Esperado: exp(x)-3*x');
console.log('  Status:', result2 === 'exp(x)-3*x' ? '✅ CORRECTO' : '❌ INCORRECTO');
console.log();

// Test 3: x^2-4 (cuadrática simple)
const expr3 = 'x^2-4';
const result3 = prepareFunctionExpression(expr3);
console.log('Test 3: x^2-4');
console.log('  Input: ', expr3);
console.log('  Output:', result3);
console.log('  Esperado: pow(x, 2)-4');
console.log('  Status:', result3 === 'pow(x, 2)-4' ? '✅ CORRECTO' : '❌ INCORRECTO');
console.log();

// Test 4: 2^x-8 (exponencial con base numérica)
const expr4 = '2^x-8';
const result4 = prepareFunctionExpression(expr4);
console.log('Test 4: 2^x-8');
console.log('  Input: ', expr4);
console.log('  Output:', result4);
console.log('  Esperado: pow(2, x)-8');
console.log('  Status:', result4 === 'pow(2, x)-8' ? '✅ CORRECTO' : '❌ INCORRECTO');

