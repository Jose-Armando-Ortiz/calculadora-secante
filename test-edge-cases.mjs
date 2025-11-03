// Test de casos problemáticos y edge cases
import('./test-examples.mjs').then(() => {
  
const FunctionEvaluator = class {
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
};

const SecantMethod = class {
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
          return {
            root: x1,
            iterations: iteration + 1,
            converged: true,
            message: `Raíz encontrada`
          };
        }

        const denom = fx1 - fx0;
        const denomThreshold = Math.max(Number.EPSILON, Math.abs(fx1) * 1e-14, Math.abs(fx0) * 1e-14);
        if (Math.abs(denom) < denomThreshold) {
          return {
            root: NaN,
            converged: false,
            message: 'División por cero: f(x1) - f(x0) ≈ 0'
          };
        }

        x2 = x1 - fx1 * (x1 - x0) / denom;

        if (!isFinite(x2)) {
          return {
            root: NaN,
            converged: false,
            message: 'Valor no finito'
          };
        }

        const errAbs = Math.abs(x2 - x1);
        const errRel = Math.abs(errAbs / (Math.abs(x2) + Number.EPSILON));

        iterationsData.push({ iteration: iteration + 1, x0, x1, x2, error: errAbs });

        if (iteration >= 10) {
          const lookBack = 5;
          const prevIndex = Math.max(0, iterationsData.length - 1 - lookBack);
          const prevError = iterationsData[prevIndex]?.error ?? Infinity;
          if (errAbs >= prevError) {
            return {
              root: x2,
              iterations: iteration + 1,
              converged: false,
              message: 'No converge o converge lentamente'
            };
          }
        }

        if (errAbs <= tolAbs || errRel <= tolRel) {
          return {
            root: x2,
            iterations: iteration + 1,
            converged: true,
            message: 'Convergencia alcanzada'
          };
        }

        x0 = x1;
        x1 = x2;
        iteration++;
      }

      return {
        root: x2,
        iterations: iteration,
        converged: false,
        message: 'Máximo de iteraciones'
      };

    } catch (error) {
      return {
        root: NaN,
        converged: false,
        message: `Error: ${error.message}`
      };
    }
  }
};

const calculator = new SecantMethod();

console.log('\n🔬 Probando casos problemáticos...\n');

const problematicCases = [
  {
    name: 'Función constante (sin raíz)',
    func: '5',
    x0: 0,
    x1: 1,
    shouldFail: true
  },
  {
    name: 'Función con múltiples raíces',
    func: 'sin(x)',
    x0: 2,
    x1: 4,
    shouldFail: false
  },
  {
    name: 'Función con discontinuidad',
    func: '1/x',
    x0: -1,
    x1: 1,
    shouldFail: true
  },
  {
    name: 'Puntos muy cercanos',
    func: 'x^2 - 1',
    x0: 0.5,
    x1: 0.50001,
    shouldFail: false
  },
  {
    name: 'Función con derivada cero en la raíz',
    func: 'x^2',
    x0: -1,
    x1: 1,
    shouldFail: false
  },
  {
    name: 'Raíz negativa',
    func: 'x^2 - 4',
    x0: -3,
    x1: -1,
    shouldFail: false
  },
  {
    name: 'Función exponencial grande',
    func: 'exp(x) - 100',
    x0: 4,
    x1: 5,
    shouldFail: false
  },
  {
    name: 'Tangente (periódica)',
    func: 'tan(x)',
    x0: 3,
    x1: 3.2,
    shouldFail: false
  }
];

problematicCases.forEach((testCase, index) => {
  console.log(`Test ${index + 1}: ${testCase.name}`);
  console.log(`Función: ${testCase.func}, x0=${testCase.x0}, x1=${testCase.x1}`);
  
  try {
    const result = calculator.solve(testCase.func, testCase.x0, testCase.x1, {
      tolerance: 0.0001,
      maxIterations: 100
    });
    
    if (result.converged) {
      console.log(`✅ Convergió: raíz = ${result.root.toFixed(6)} (${result.iterations} iter)`);
      if (testCase.shouldFail) {
        console.log(`⚠️ Se esperaba que fallara pero convergió`);
      }
    } else {
      console.log(`❌ No convergió: ${result.message}`);
      if (!testCase.shouldFail) {
        console.log(`⚠️ Se esperaba convergencia`);
      }
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log('');
});

console.log('✅ Tests completados. Revisa los resultados arriba.\n');

});
