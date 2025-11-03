// Test de normalización Unicode y casos edge
function normalizeExpression(expr) {
  let result = expr;
  
  // Normalizar operadores matemáticos Unicode
  const unicodeReplacements = {
    // Signos de resta/menos
    '\u2212': '-',  // MINUS SIGN (−)
    '\u2013': '-',  // EN DASH (–)
    '\u2014': '-',  // EM DASH (—)
    
    // Signos de multiplicación
    '\u00D7': '*',  // MULTIPLICATION SIGN (×)
    '\u22C5': '*',  // DOT OPERATOR (⋅)
    '\u2217': '*',  // ASTERISK OPERATOR (∗)
    
    // Signos de división
    '\u00F7': '/',  // DIVISION SIGN (÷)
    '\u2215': '/',  // DIVISION SLASH (∕)
    
    // Potencias y superíndices comunes
    '\u00B2': '^2', // SUPERSCRIPT TWO (²)
    '\u00B3': '^3', // SUPERSCRIPT THREE (³)
    
    // Espacios especiales a espacio normal
    '\u00A0': ' ',  // NO-BREAK SPACE
  };
  
  for (const [unicode, ascii] of Object.entries(unicodeReplacements)) {
    result = result.replaceAll(unicode, ascii);
  }
  
  result = result.replace(/\s+/g, ' ').trim();
  return result;
}

function addImplicitMultiplication(expr) {
  let result = expr;
  
  const mathFunctions = [
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
    'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
    'exp', 'log', 'log10', 'log2', 'log1p',
    'sqrt', 'cbrt', 'pow', 'abs', 'sign',
    'ceil', 'floor', 'round', 'trunc',
    'min', 'max'
  ];
  
  result = result.replace(/(\d)([a-zA-Z])(?![eE][-+]?\d)/g, '$1*$2');
  result = result.replace(/\)\s*\(/g, ')*(');
  result = result.replace(/(\d)\s*\(/g, '$1*(');
  result = result.replace(/\)\s*(\d)/g, ')*$1');
  result = result.replace(/\)\s*([a-zA-Z])/g, ')*$1');
  
  mathFunctions.forEach(func => {
    const regex = new RegExp(`\\b${func}\\s*\\*\\s*\\(`, 'gi');
    result = result.replace(regex, `${func}(`);
  });
  
  return result;
}

function prepareFunctionExpression(expression) {
  let result = expression.trim();
  
  // PASO 0: Normalizar caracteres unicode
  result = normalizeExpression(result);
  
  // PASO 1: Reemplazar ^ por pow()
  result = result.replace(
    /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^+\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
    (_match, base, exponent) => `pow(${base}, ${exponent})`
  );
  
  // PASO 2: Reemplazar constantes
  result = result.replace(/\bpi\b/gi, 'PI');
  result = result.replace(/\be\b(?!xp)/gi, 'E');
  
  // PASO 3: Multiplicación implícita
  result = addImplicitMultiplication(result);
  
  return result;
}

console.log('🧪 Test de Normalización Unicode y Casos Especiales\n');

const tests = [
  // Casos con caracteres Unicode
  { input: 'x^3−2x−5', expected: 'pow(x, 3)-2*x-5', desc: 'Unicode minus sign (−)' },
  { input: 'x²−4', expected: 'pow(x, 2)-4', desc: 'Superscript ²' },
  { input: 'x³−2x−5', expected: 'pow(x, 3)-2*x-5', desc: 'Superscript ³' },
  { input: '2×x−1', expected: '2*x-1', desc: 'Unicode multiplication (×)' },
  { input: '10÷x', expected: '10/x', desc: 'Unicode division (÷)' },
  
  // Casos originales que ya funcionaban
  { input: 'e^x-3x', expected: 'pow(E, x)-3*x', desc: 'Exponencial con e' },
  { input: 'x^2-4', expected: 'pow(x, 2)-4', desc: 'Cuadrática simple' },
  { input: '2sin(x)', expected: '2*sin(x)', desc: 'Multiplicación implícita con función' },
  
  // Casos edge con espacios
  { input: 'x ^ 2 - 4', expected: 'pow(x, 2) - 4', desc: 'Con espacios' },
  { input: 'x^3 - 2 x - 5', expected: 'pow(x, 3) - 2* x - 5', desc: 'Con espacios mixtos' },
  
  // Casos con notación científica (NO deben romperse)
  { input: '1e-5+x', expected: '1*E-5+x', desc: 'Notación científica (puede fallar)' },
  { input: 'exp(x)-2', expected: 'exp(x)-2', desc: 'exp() no debe convertirse' },
  
  // Casos complejos
  { input: '(x+1)(x-1)', expected: '(x+1)*(x-1)', desc: 'Producto de binomios' },
  { input: 'sin(x)cos(x)', expected: 'sin(x)*cos(x)', desc: 'Producto de funciones' },
];

let passed = 0;
let failed = 0;

tests.forEach((test, i) => {
  const result = prepareFunctionExpression(test.input);
  const status = result === test.expected ? '✅' : '❌';
  const match = result === test.expected;
  
  if (match) passed++;
  else failed++;
  
  console.log(`Test ${i + 1}: ${test.desc}`);
  console.log(`  Input:    "${test.input}"`);
  console.log(`  Output:   "${result}"`);
  console.log(`  Expected: "${test.expected}"`);
  console.log(`  ${status} ${match ? 'PASS' : 'FAIL'}\n`);
});

console.log(`\n📊 Resumen: ${passed}/${tests.length} tests pasaron, ${failed} fallaron`);
