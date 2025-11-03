// Test rápido de los ejemplos de la calculadora
// Ejecutar con: node test-examples.mjs

class FunctionEvaluator {
  allowedFunctions = [
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
    'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
    'log', 'log10', 'log2', 'exp', 'pow', 'sqrt', 'cbrt',
    'abs', 'floor', 'ceil', 'round', 'max', 'min',
    'PI', 'E', 'LN2', 'LN10', 'LOG2E', 'LOG10E', 'SQRT1_2', 'SQRT2'
  ];

  compile(expression) {
    const safeExpression = expression
      .replace(/(\w+|\([^)]+\))\s*\^\s*(\w+|\([^)]+\))/g, 'pow($1, $2)')
      .replace(/\bpi\b/gi, 'PI')
      .replace(/\be\b/gi, 'E')
      .replace(/\bx\b/g, 'x');
    
    const func = new Function('x', 'Math', `
      const {${this.allowedFunctions.join(', ')}} = Math;
      return ${safeExpression};
    `);
    return func;
  }

  evaluate(expression, x) {
    const func = this.compile(expression);
    const result = func(x, Math);
    if (!isFinite(result)) {
      throw new Error(`La función no está definida en x = ${x}`);
    }
    return result;
  }
}

class SecantMethod {
  constructor() {
    this.functionEvaluator = new FunctionEvaluator();
  }

  solve(func, x0, x1, options = {}) {
    const { tolerance = 1e-10, maxIterations = 1000 } = options;
    
    let iteration = 0;
    let x2 = x1;
    const iterationsData = [];
    const tolAbs = tolerance;
    const tolRel = Math.max(1e-12, tolerance);

    try {
      while (iteration < maxIterations) {
        const fx0 = this.functionEvaluator.evaluate(func, x0);
        const fx1 = this.functionEvaluator.evaluate(func, x1);

        if (Math.abs(fx1) <= tolAbs) {
          iterationsData.push({ iteration: iteration + 1, x0, x1, fx0, fx1, x2: x1, error: Math.abs(fx1) });
          return {
            root: x1,
            iterations: iteration + 1,
            error: Math.abs(fx1),
            converged: true,
            message: `Raíz encontrada en x = ${x1}`,
            iterationsData
          };
        }

        const denom = fx1 - fx0;
        const denomThreshold = Math.max(Number.EPSILON, Math.abs(fx1) * 1e-14, Math.abs(fx0) * 1e-14);
        if (Math.abs(denom) < denomThreshold) {
          return {
            root: NaN,
            iterations: iteration,
            error: Infinity,
            converged: false,
            message: 'División por cero: f(x1) - f(x0) ≈ 0',
            iterationsData
          };
        }

        x2 = x1 - fx1 * (x1 - x0) / denom;

        if (!isFinite(x2)) {
          return {
            root: NaN,
            iterations: iteration,
            error: Infinity,
            converged: false,
            message: 'El método produjo un valor no finito',
            iterationsData
          };
        }

        const errAbs = Math.abs(x2 - x1);
        const errRel = Math.abs(errAbs / (Math.abs(x2) + Number.EPSILON));

        iterationsData.push({
          iteration: iteration + 1,
          x0,
          x1,
          fx0,
          fx1,
          x2,
          error: errAbs
        });

        if (iteration >= 10) {
          const lookBack = 5;
          const prevIndex = Math.max(0, iterationsData.length - 1 - lookBack);
          const prevError = iterationsData[prevIndex]?.error ?? Infinity;
          if (errAbs >= prevError) {
            return {
              root: x2,
              iterations: iteration + 1,
              error: errAbs,
              converged: false,
              message: 'El método parece no converger o converge muy lentamente',
              iterationsData
            };
          }
        }

        if (errAbs <= tolAbs || errRel <= tolRel || Math.abs(fx1) <= tolAbs) {
          return {
            root: x2,
            iterations: iteration + 1,
            error: errAbs,
            converged: true,
            message: `Convergencia alcanzada en ${iteration + 1} iteraciones`,
            iterationsData
          };
        }

        x0 = x1;
        x1 = x2;
        iteration++;
      }

      const lastError = iterationsData.length > 0 ? iterationsData[iterationsData.length - 1].error : Infinity;
      return {
        root: x2,
        iterations: iteration,
        error: lastError,
        converged: false,
        message: `Máximo número de iteraciones alcanzado (${maxIterations})`,
        iterationsData
      };

    } catch (error) {
      return {
        root: NaN,
        iterations: iteration,
        error: Infinity,
        converged: false,
        message: `Error: ${error.message}`,
        iterationsData
      };
    }
  }
}

// Probar cada ejemplo
const calculator = new SecantMethod();

const examples = [
  {
    func: 'x^2 - 4',
    x0: 1,
    x1: 3,
    description: 'Ecuación cuadrática: x² - 4 = 0',
    expected: 2
  },
  {
    func: 'x^3 - 2*x - 5',
    x0: 2,
    x1: 3,
    description: 'Ecuación cúbica: x³ - 2x - 5 = 0',
    expected: 2.094551
  },
  {
    func: 'cos(x) - x',
    x0: 0,
    x1: 1,
    description: 'Ecuación trascendente: cos(x) - x = 0',
    expected: 0.739085
  },
  {
    func: 'exp(x) - 2',
    x0: 0,
    x1: 1,
    description: 'Ecuación exponencial: eˣ - 2 = 0',
    expected: Math.log(2) // 0.693147
  },
  {
    func: 'log(x) - 1',
    x0: 2,
    x1: 3,
    description: 'Ecuación logarítmica: ln(x) - 1 = 0',
    expected: Math.E // 2.718282
  }
];

console.log('🧪 Probando ejemplos de la calculadora...\n');

examples.forEach((example, index) => {
  console.log(`Test ${index + 1}: ${example.description}`);
  console.log(`Función: ${example.func}`);
  console.log(`Puntos iniciales: x0=${example.x0}, x1=${example.x1}`);
  
  try {
    const result = calculator.solve(example.func, example.x0, example.x1, {
      tolerance: 0.0001,
      maxIterations: 100
    });
    
    console.log(`✓ Raíz: ${result.root.toFixed(6)}`);
    console.log(`  Iteraciones: ${result.iterations}`);
    console.log(`  Convergió: ${result.converged ? '✅ Sí' : '❌ No'}`);
    console.log(`  Error: ${result.error.toExponential(2)}`);
    
    if (result.converged) {
      const diff = Math.abs(result.root - example.expected);
      if (diff < 0.01) {
        console.log(`  ✅ CORRECTO (esperado: ${example.expected.toFixed(6)})`);
      } else {
        console.log(`  ⚠️ DIFERENCIA (esperado: ${example.expected.toFixed(6)}, diff: ${diff.toFixed(6)})`);
      }
    } else {
      console.log(`  ❌ FALLÓ: ${result.message}`);
    }
  } catch (error) {
    console.log(`  ❌ ERROR: ${error.message}`);
  }
  
  console.log('');
});
