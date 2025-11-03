import { SecantMethod, FunctionEvaluator } from '../calculadora/calculadora';

/**
 * Casos de prueba para el método de la secante
 * Ejecuta este archivo en la consola del navegador para validar la implementación
 */

console.log('🧪 Iniciando pruebas del Método de la Secante...\n');

const calculator = new SecantMethod();
const evaluator = new FunctionEvaluator();

// Test 1: Ecuación cuadrática simple
console.log('📊 Test 1: Ecuación cuadrática (x² - 4 = 0)');
try {
  const result1 = calculator.solve('x^2 - 4', 1, 3, { tolerance: 0.0001, maxIterations: 100 });
  console.log(`✅ Raíz encontrada: ${result1.root.toFixed(6)}`);
  console.log(`   Iteraciones: ${result1.iterations}`);
  console.log(`   Error: ${result1.error.toExponential(2)}`);
  console.log(`   Convergió: ${result1.converged ? '✅' : '❌'}`);
  
  // Verificar que la raíz es correcta (debería ser 2)
  const verification1 = Math.abs(result1.root - 2) < 0.001;
  console.log(`   Verificación: ${verification1 ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 1:', error);
}

// Test 2: Ecuación cúbica
console.log('📊 Test 2: Ecuación cúbica (x³ - 2x - 5 = 0)');
try {
  const result2 = calculator.solve('x^3 - 2*x - 5', 2, 3, { tolerance: 0.0001 });
  console.log(`✅ Raíz encontrada: ${result2.root.toFixed(6)}`);
  console.log(`   Iteraciones: ${result2.iterations}`);
  console.log(`   Error: ${result2.error.toExponential(2)}`);
  console.log(`   Convergió: ${result2.converged ? '✅' : '❌'}`);
  
  // Verificar evaluando la función en la raíz
  const fx = evaluator.evaluate('x^3 - 2*x - 5', result2.root);
  const verification2 = Math.abs(fx) < 0.01;
  console.log(`   f(raíz) = ${fx.toFixed(6)}`);
  console.log(`   Verificación: ${verification2 ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 2:', error);
}

// Test 3: Ecuación trascendente
console.log('📊 Test 3: Ecuación trascendente (cos(x) - x = 0)');
try {
  const result3 = calculator.solve('cos(x) - x', 0, 1, { tolerance: 0.00001 });
  console.log(`✅ Raíz encontrada: ${result3.root.toFixed(6)}`);
  console.log(`   Iteraciones: ${result3.iterations}`);
  console.log(`   Error: ${result3.error.toExponential(2)}`);
  console.log(`   Convergió: ${result3.converged ? '✅' : '❌'}`);
  
  // La raíz debería ser aproximadamente 0.739085
  const verification3 = Math.abs(result3.root - 0.739085) < 0.001;
  console.log(`   Verificación: ${verification3 ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 3:', error);
}

// Test 4: Ecuación exponencial
console.log('📊 Test 4: Ecuación exponencial (e^x - 2 = 0)');
try {
  const result4 = calculator.solve('exp(x) - 2', 0, 1, { tolerance: 0.00001 });
  console.log(`✅ Raíz encontrada: ${result4.root.toFixed(6)}`);
  console.log(`   Iteraciones: ${result4.iterations}`);
  console.log(`   Error: ${result4.error.toExponential(2)}`);
  console.log(`   Convergió: ${result4.converged ? '✅' : '❌'}`);
  
  // La raíz debería ser ln(2) ≈ 0.693147
  const verification4 = Math.abs(result4.root - Math.log(2)) < 0.001;
  console.log(`   Verificación: ${verification4 ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 4:', error);
}

// Test 5: Validación de errores - División por cero
console.log('📊 Test 5: Validación - División por cero');
try {
  const result5 = calculator.solve('5', 1, 2); // Función constante
  console.log(`   Estado: ${result5.converged ? 'Convergió' : 'No convergió'}`);
  console.log(`   Mensaje: ${result5.message}`);
  console.log(`   Verificación: ${!result5.converged ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 5:', error);
}

// Test 6: Validación de función inválida
console.log('📊 Test 6: Validación - Función inválida');
try {
  const result6 = calculator.solve('invalid_function(x)', 0, 1);
  console.log(`   Estado: ${result6.converged ? 'Convergió' : 'No convergió'}`);
  console.log(`   Mensaje: ${result6.message}`);
  console.log(`   Verificación: ${!result6.converged ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 6:', error);
}

// Test 7: Puntos iniciales iguales
console.log('📊 Test 7: Validación - Puntos iniciales iguales');
try {
  const result7 = calculator.solve('x^2 - 1', 1, 1);
  console.log(`   Estado: ${result7.converged ? 'Convergió' : 'No convergió'}`);
  console.log(`   Mensaje: ${result7.message}`);
  console.log(`   Verificación: ${!result7.converged ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 7:', error);
}

// Test 8: Evaluador de funciones - Funciones complejas
console.log('📊 Test 8: Evaluador - Funciones matemáticas complejas');
try {
  const tests = [
    { expr: 'sin(PI/2)', expected: 1, x: 0 },
    { expr: 'cos(0)', expected: 1, x: 0 },
    { expr: 'log(E)', expected: 1, x: 0 },
    { expr: 'sqrt(4)', expected: 2, x: 0 },
    { expr: 'abs(-5)', expected: 5, x: 0 },
    { expr: 'pow(2, 3)', expected: 8, x: 0 }
  ];
  
  tests.forEach((test) => {
    try {
      const result = evaluator.evaluate(test.expr, test.x);
      const isCorrect = Math.abs(result - test.expected) < 0.0001;
      console.log(`   ${test.expr} = ${result.toFixed(4)} ${isCorrect ? '✅' : '❌'}`);
    } catch (error) {
      console.log(`   ${test.expr} = ERROR ❌`);
    }
  });
  console.log('');
} catch (error) {
  console.error('❌ Error en Test 8:', error);
}

// Test 9: Sugerencias de puntos iniciales
console.log('📊 Test 9: Sugerencias de puntos iniciales');
try {
  const functions = [
    'x^2 - 4',
    'x^3 - 2*x - 5',
    'cos(x) - x',
    'sin(x)'
  ];
  
  functions.forEach(func => {
    const suggestions = calculator.suggestInitialPoints(func, { min: -5, max: 5 });
    console.log(`   ${func}: [${suggestions.slice(0, 4).map(x => x.toFixed(2)).join(', ')}]`);
  });
  console.log('');
} catch (error) {
  console.error('❌ Error en Test 9:', error);
}

// Test 10: Rendimiento con alta precisión
console.log('📊 Test 10: Rendimiento - Alta precisión');
try {
  const startTime = performance.now();
  const result10 = calculator.solve('x^3 - 2*x - 5', 2, 3, { 
    tolerance: 1e-15, 
    maxIterations: 1000 
  });
  const endTime = performance.now();
  
  console.log(`✅ Raíz: ${result10.root.toFixed(12)}`);
  console.log(`   Iteraciones: ${result10.iterations}`);
  console.log(`   Tiempo: ${(endTime - startTime).toFixed(2)}ms`);
  console.log(`   Error final: ${result10.error.toExponential(2)}`);
  console.log(`   Verificación: ${result10.converged ? '✅ CORRECTO' : '❌ INCORRECTO'}\n`);
} catch (error) {
  console.error('❌ Error en Test 10:', error);
}

console.log('🎉 Pruebas completadas. Revisa los resultados arriba para verificar que todo funciona correctamente.');
console.log('📋 Para usar la calculadora en tu código:');
console.log(`
const calculator = new SecantMethod();
const result = calculator.solve('x^2 - 4', 1, 3);
console.log('Raíz:', result.root);
`);

// Exportar para uso en tests automatizados
export const testSuite = {
  calculator,
  evaluator,
  runBasicTests: () => {
    const tests = [
      { func: 'x^2 - 4', x0: 1, x1: 3, expected: 2 },
      { func: 'x^3 - 8', x0: 1, x1: 3, expected: 2 },
      { func: 'exp(x) - 2', x0: 0, x1: 1, expected: Math.log(2) }
    ];
    
    return tests.map(test => {
      const result = calculator.solve(test.func, test.x0, test.x1);
      return {
        ...test,
        result: result.root,
        converged: result.converged,
        error: Math.abs(result.root - test.expected),
        passed: Math.abs(result.root - test.expected) < 0.001 && result.converged
      };
    });
  }
};