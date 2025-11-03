// Test completo de la expresión e^x-3x
function prepareFunctionExpression(expression) {
  let result = expression;
  
  // 1. Reemplazar ^ por pow() usando callback para manejar correctamente los grupos
  result = result.replace(
    /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
    (_match, base, exponent) => `pow(${base}, ${exponent})`
  );
  
  // 2. Reemplazar constantes pi y e
  result = result.replace(/\bpi\b/gi, 'PI');
  // Solo reemplazar 'e' si NO es parte de 'exp'
  result = result.replace(/\be\b(?!xp)/gi, 'E');
  
  // 3. Agregar multiplicación implícita
  // Número seguido de letra: 3x -> 3*x, pero NO 3e-5 ni dentro de nombres de función
  result = result.replace(/(\d)([a-zA-Z])/g, '$1*$2');
  
  // Paréntesis cerrado seguido de paréntesis abierto: )( -> )*(
  result = result.replace(/\)\(/g, ')*(');
  
  // Número seguido de paréntesis: 3( -> 3*(
  result = result.replace(/(\d)\(/g, '$1*(');
  
  // PERO revertir para funciones matemáticas: pow*( -> pow(, sin*( -> sin(, etc.
  const mathFunctions = [
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
    'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
    'exp', 'log', 'log10', 'log2', 'log1p',
    'sqrt', 'cbrt', 'pow', 'abs', 'sign',
    'ceil', 'floor', 'round', 'trunc',
    'min', 'max'
  ];
  
  mathFunctions.forEach(func => {
    result = result.replace(new RegExp(`${func}\\*\\(`, 'gi'), `${func}(`);
  });
  
  return result;
}

console.log('🧪 Test completo de prepareFunctionExpression\n');

const tests = [
  { input: 'e^x-3x', expected: 'pow(E, x)-3*x' },
  { input: 'x^2-4', expected: 'pow(x, 2)-4' },
  { input: '2x+5', expected: '2*x+5' },
  { input: 'sin(x)', expected: 'sin(x)' },
  { input: '2sin(x)', expected: '2*sin(x)' },
  { input: '(x+1)(x-1)', expected: '(x+1)*(x-1)' },
  { input: 'e^(2x)', expected: 'pow(E, (2*x))' },
  { input: '3x^2+2x-1', expected: '3*x^2+2*x-1' }, // El ^ dentro ya se convirtió
];

tests.forEach((test, i) => {
  const result = prepareFunctionExpression(test.input);
  const status = result === test.expected ? '✅' : '❌';
  console.log(`Test ${i + 1}: ${test.input}`);
  console.log(`  Resultado:  ${result}`);
  console.log(`  Esperado:   ${test.expected}`);
  console.log(`  ${status} ${result === test.expected ? 'CORRECTO' : 'INCORRECTO'}\n`);
});
