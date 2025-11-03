// Test específico para x^3−2x−5 (con caracteres Unicode)
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Simular el evaluador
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

function prepareFunctionExpression(expression) {
  let result = expression.trim();
  result = normalizeExpression(result);
  
  result = result.replace(
    /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^+\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
    (_match, base, exponent) => `pow(${base}, ${exponent})`
  );
  
  result = result.replace(/\bpi\b/gi, 'PI');
  result = result.replace(/\be\b(?!xp)/gi, 'E');
  
  // Multiplicación implícita
  result = result.replace(/(\d)([a-zA-Z])(?![eE][-+]?\d)/g, '$1*$2');
  result = result.replace(/\)\s*\(/g, ')*(');
  result = result.replace(/(\d)\s*\(/g, '$1*(');
  result = result.replace(/\)\s*(\d)/g, ')*$1');
  result = result.replace(/\)\s*([a-zA-Z])/g, ')*$1');
  
  const mathFunctions = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'pow', 'abs'];
  mathFunctions.forEach(func => {
    const regex = new RegExp(`\\b${func}\\s*\\*\\s*\\(`, 'gi');
    result = result.replace(regex, `${func}(`);
  });
  
  return result;
}

function evaluate(expression, x) {
  const safeExpr = prepareFunctionExpression(expression);
  const func = new Function('x', 'Math', `
    const {sin, cos, tan, exp, log, sqrt, pow, abs, PI, E} = Math;
    return ${safeExpr};
  `);
  return func(x, Math);
}

console.log('🧪 Test específico: x³−2x−5 (con Unicode)\n');

// Test 1: Normalización
const input = 'x^3−2x−5';
console.log('PASO 1: Entrada original');
console.log(`  Input: "${input}"`);
console.log(`  Char codes:`, [...input].map(c => `'${c}'(U+${c.charCodeAt(0).toString(16).toUpperCase()})`).join(', '));
console.log();

const normalized = normalizeExpression(input);
console.log('PASO 2: Después de normalización');
console.log(`  Result: "${normalized}"`);
console.log();

const prepared = prepareFunctionExpression(input);
console.log('PASO 3: Después de preparación completa');
console.log(`  Result: "${prepared}"`);
console.log();

// Test 2: Evaluar en algunos puntos
console.log('PASO 4: Evaluación en puntos específicos');
try {
  const testPoints = [0, 1, 2, 2.094551, 3];
  testPoints.forEach(x => {
    const result = evaluate(input, x);
    console.log(`  f(${x}) = ${result.toFixed(6)}`);
  });
} catch (error) {
  console.log(`  ❌ Error: ${error.message}`);
}
console.log();

// Test 3: Método de la secante simulado (simplificado)
console.log('PASO 5: Simulación del método de la secante');
let x0 = 2;
let x1 = 3;
const tolerance = 0.0001;
const maxIter = 20;

try {
  console.log(`  Función: ${input}`);
  console.log(`  Normalizada: ${prepared}`);
  console.log(`  x0 = ${x0}, x1 = ${x1}`);
  console.log();
  
  for (let i = 0; i < maxIter; i++) {
    const fx0 = evaluate(input, x0);
    const fx1 = evaluate(input, x1);
    
    if (Math.abs(fx1 - fx0) < 1e-14) {
      console.log(`  ❌ División por cero en iteración ${i + 1}`);
      break;
    }
    
    const x2 = x1 - fx1 * (x1 - x0) / (fx1 - fx0);
    const error = Math.abs(x2 - x1);
    
    console.log(`  Iter ${i + 1}: x = ${x2.toFixed(6)}, f(x) = ${evaluate(input, x2).toFixed(8)}, error = ${error.toExponential(2)}`);
    
    if (error < tolerance) {
      console.log(`  ✅ Convergió en ${i + 1} iteraciones`);
      console.log(`  ✅ Raíz: ${x2.toFixed(6)}`);
      break;
    }
    
    x0 = x1;
    x1 = x2;
  }
} catch (error) {
  console.log(`  ❌ Error: ${error.message}`);
}
