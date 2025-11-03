// Test para cos(x)−xe^x
function normalizeExpression(expr) {
  let result = expr;
  const unicodeReplacements = {
    '\u2212': '-', '\u2013': '-', '\u2014': '-',
    '\u00D7': '*', '\u22C5': '*', '\u2217': '*',
    '\u00F7': '/', '\u2215': '/',
    '\u00B2': '^2', '\u00B3': '^3',
    '\u00A0': ' ',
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
  
  // 1. Letra seguida de letra para variables y constantes
  result = result.replace(/\b([a-z])(E|PI)\b/gi, '$1*$2');
  result = result.replace(/\b([a-z])([a-z])\b/g, '$1*$2');
  
  // 2. Número seguido de letra
  result = result.replace(/(\d)([a-zA-Z])(?![eE][-+]?\d)/g, '$1*$2');
  
  // 3. Paréntesis
  result = result.replace(/\)\s*\(/g, ')*(');
  result = result.replace(/(\d)\s*\(/g, '$1*(');
  result = result.replace(/\)\s*(\d)/g, ')*$1');
  result = result.replace(/\)\s*([a-zA-Z])/g, ')*$1');
  
  // 4. Revertir para funciones
  mathFunctions.forEach(func => {
    const regex = new RegExp(`\\b${func}\\s*\\*\\s*\\(`, 'gi');
    result = result.replace(regex, `${func}(`);
  });
  
  return result;
}

function prepareFunctionExpression(expression) {
  let result = expression.trim();
  
  console.log('PASO 0: Input original');
  console.log(`  "${result}"`);
  console.log(`  Chars: ${[...result].map(c => `'${c}'(U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')})`).join(', ')}`);
  console.log();
  
  // PASO 0: Normalizar
  result = normalizeExpression(result);
  console.log('PASO 1: Después de normalizeExpression');
  console.log(`  "${result}"`);
  console.log();
  
  // PASO 1: Multiplicación implícita PRIMERO
  result = addImplicitMultiplication(result);
  console.log('PASO 2: Después de multiplicación implícita');
  console.log(`  "${result}"`);
  console.log();
  
  // PASO 2: Reemplazar constantes DESPUÉS
  result = result.replace(/\bpi\b/gi, 'PI');
  result = result.replace(/\be\b(?!xp)/gi, 'E');
  console.log('PASO 3: Después de reemplazar constantes');
  console.log(`  "${result}"`);
  console.log();
  
  // PASO 3: Reemplazar ^ al final
  result = result.replace(
    /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^+\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
    (_match, base, exponent) => `pow(${base}, ${exponent})`
  );
  console.log('PASO 4: Después de reemplazar ^');
  console.log(`  "${result}"`);
  console.log();
  
  return result;
}

console.log('🧪 Test: cos(x)−xe^x\n');
console.log('='.repeat(60));
console.log();

const input = 'cos(x)−xe^x';
const result = prepareFunctionExpression(input);

console.log('='.repeat(60));
console.log('RESULTADO FINAL:');
console.log(`  Input:  "${input}"`);
console.log(`  Output: "${result}"`);
console.log(`  Esperado: "cos(x)-x*pow(E, x)"`);
console.log();

// Verificar si se puede evaluar
try {
  const func = new Function('x', 'Math', `
    const {sin, cos, tan, exp, log, sqrt, pow, abs, PI, E} = Math;
    return ${result};
  `);
  
  console.log('✅ La expresión compila correctamente');
  console.log('Evaluando en algunos puntos:');
  [0, 0.5, 1, 1.5, 2].forEach(x => {
    const value = func(x, Math);
    console.log(`  f(${x}) = ${value.toFixed(6)}`);
  });
} catch (error) {
  console.log(`❌ Error al compilar: ${error.message}`);
}
