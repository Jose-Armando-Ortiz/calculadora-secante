/**
 * Resultado del método de la secante
 */
export interface SecantResult {
  root: number;
  iterations: number;
  error: number;
  converged: boolean;
  message: string;
  iterationsData: Array<{
    iteration: number;
    x0: number;
    x1: number;
    fx0: number;
    fx1: number;
    x2: number;
    error: number;
  }>;
}

/**
 * Opciones para el método de la secante
 */
export interface SecantOptions {
  tolerance?: number;
  maxIterations?: number;
  verbose?: boolean;
}

/**
 * Evaluador seguro de funciones matemáticas
 */
export class FunctionEvaluator {
  private allowedFunctions = [
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
    'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
    'log', 'log10', 'log2', 'exp', 'pow', 'sqrt', 'cbrt',
    'abs', 'floor', 'ceil', 'round', 'max', 'min',
    'PI', 'E', 'LN2', 'LN10', 'LOG2E', 'LOG10E', 'SQRT1_2', 'SQRT2'
  ];

  /**
   * Evalúa una función matemática de forma segura
   * @param expression - La expresión matemática como string
   * @param x - El valor de x a evaluar
   * @returns El resultado de la evaluación
   */
  evaluate(expression: string, x: number): number {
    try {
      // Validar que la expresión no contenga código malicioso
      if (this.containsMaliciousCode(expression)) {
        throw new Error('La expresión contiene código no permitido');
      }

      // Compilar la expresión y luego evaluarla
      const func = this.compile(expression);
      const result = func(x, Math);
      
      if (!isFinite(result)) {
        throw new Error(`La función no está definida en x = ${x}`);
      }
      
      return result;
    } catch (error) {
      throw new Error(`Error evaluando la función: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    }
  }

  /**
   * Compila una expresión matemática a una función (no la ejecuta)
   * Devuelve una función (x, Math) => number
   */
  compile(expression: string): (x: number, Math: any) => number {
    // Verificar código malicioso antes de compilar
    if (this.containsMaliciousCode(expression)) {
      throw new Error('La expresión contiene código no permitido');
    }

    const safeExpression = this.prepareFunctionExpression(expression);
    try {
      // Compilar la función; si hay errores de sintaxis esto lanzará
      const func = new Function('x', 'Math', `
        const {${this.allowedFunctions.join(', ')}} = Math;
        return ${safeExpression};
      `);
      return func as unknown as (x: number, Math: any) => number;
    } catch (err) {
      throw new Error(`Error de sintaxis en la expresión: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /**
   * Verifica si la expresión contiene código malicioso
   */
  private containsMaliciousCode(expression: string): boolean {
    const dangerousPatterns = [
      /\beval\b/, /\bfunction\b/, /\bsetTimeout\b/, /\bsetInterval\b/,
      /\bdocument\b/, /\bwindow\b/, /\bglobal\b/, /\bprocess\b/,
      /\brequire\b/, /\bimport\b/, /\bexport\b/, /\bdelete\b/,
      /\bnew\s+\w/, /\bthis\b/, /\bprototype\b/, /\bconstructor\b/
    ];
    
    return dangerousPatterns.some(pattern => pattern.test(expression));
  }

  /**
   * Prepara la expresión reemplazando patrones comunes y normalizando caracteres
   */
  private prepareFunctionExpression(expression: string): string {
    let result = expression.trim();
    
    // PASO 0: Normalizar caracteres unicode especiales y espacios
    result = this.normalizeExpression(result);
    
    // PASO 1: Agregar multiplicación implícita PRIMERO
    // Esto separa xe en x*e, 2x en 2*x, etc.
    result = this.addImplicitMultiplication(result);
    
    // PASO 2: Reemplazar constantes matemáticas DESPUÉS de separar variables
    // Ahora x*e se puede convertir en x*E
    result = result.replace(/\bpi\b/gi, 'PI');
    result = result.replace(/\be\b(?!xp)/gi, 'E');
    
    // PASO 3: Reemplazar ^ por pow() al final
    result = result.replace(
      /([\d.]+|[a-zA-Z_]\w*|\([^)]+\))\s*\^+\s*([\d.]+|[a-zA-Z_]\w*|\([^)]+\))/g,
      (_match, base, exponent) => `pow(${base}, ${exponent})`
    );
    
    return result;
  }

  /**
   * Normaliza la expresión convirtiendo caracteres especiales Unicode a ASCII
   */
  private normalizeExpression(expr: string): string {
    let result = expr;
    
    // Normalizar operadores matemáticos Unicode
    const unicodeReplacements: Record<string, string> = {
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
      '\u2074': '^4', // SUPERSCRIPT FOUR (⁴)
      '\u2075': '^5', // SUPERSCRIPT FIVE (⁵)
      '\u2076': '^6', // SUPERSCRIPT SIX (⁶)
      '\u2077': '^7', // SUPERSCRIPT SEVEN (⁷)
      '\u2078': '^8', // SUPERSCRIPT EIGHT (⁸)
      '\u2079': '^9', // SUPERSCRIPT NINE (⁹)
      
      // Paréntesis y corchetes
      '\u2768': '(',  // MEDIUM LEFT PARENTHESIS ORNAMENT
      '\u2769': ')',  // MEDIUM RIGHT PARENTHESIS ORNAMENT
      '\u27E8': '(',  // MATHEMATICAL LEFT ANGLE BRACKET
      '\u27E9': ')',  // MATHEMATICAL RIGHT ANGLE BRACKET
      '\u3008': '(',  // LEFT ANGLE BRACKET
      '\u3009': ')',  // RIGHT ANGLE BRACKET
      
      // Espacios especiales a espacio normal
      '\u00A0': ' ',  // NO-BREAK SPACE
      '\u2009': ' ',  // THIN SPACE
      '\u200A': ' ',  // HAIR SPACE
      '\u202F': ' ',  // NARROW NO-BREAK SPACE
    };
    
    // Aplicar todos los reemplazos
    for (const [unicode, ascii] of Object.entries(unicodeReplacements)) {
      result = result.replaceAll(unicode, ascii);
    }
    
    // Remover espacios múltiples
    result = result.replace(/\s+/g, ' ').trim();
    
    return result;
  }

  /**
   * Agrega multiplicación implícita donde sea necesario
   */
  private addImplicitMultiplication(expr: string): string {
    let result = expr;
    
    // Lista de funciones matemáticas conocidas que NO deben tener * antes del paréntesis
    const mathFunctions = [
      'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
      'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
      'exp', 'log', 'log10', 'log2', 'log1p',
      'sqrt', 'cbrt', 'pow', 'abs', 'sign',
      'ceil', 'floor', 'round', 'trunc',
      'min', 'max'
    ];
    
    // 1. Letra seguida de letra SOLO si son variables de un carácter y constantes
    // xE -> x*E, pero NO exp, sin, cos, etc.
    // Detectar: variable de 1 letra + constante (E, PI) o variable
    result = result.replace(/\b([a-z])(E|PI)\b/gi, '$1*$2');  // xE -> x*E, xPI -> x*PI
    result = result.replace(/\b([a-z])([a-z])\b/g, '$1*$2');  // xy -> x*y (solo minúsculas sueltas)
    
    // 2. Número seguido de letra: 3x -> 3*x
    // Pero NO cambiar números en notación científica (1e-5)
    result = result.replace(/(\d)([a-zA-Z])(?![eE][-+]?\d)/g, '$1*$2');
    
    // 3. Paréntesis cerrado seguido de paréntesis abierto: )( -> )*(
    result = result.replace(/\)\s*\(/g, ')*(');
    
    // 4. Número seguido de paréntesis: 3( -> 3*(
    result = result.replace(/(\d)\s*\(/g, '$1*(');
    
    // 5. Paréntesis cerrado seguido de número o letra: )3 -> )*3, )x -> )*x
    result = result.replace(/\)\s*(\d)/g, ')*$1');
    result = result.replace(/\)\s*([a-zA-Z])/g, ')*$1');
    
    // 6. REVERTIR multiplicación implícita para funciones matemáticas
    // pow*( -> pow(, sin*( -> sin(, etc.
    mathFunctions.forEach(func => {
      const regex = new RegExp(`\\b${func}\\s*\\*\\s*\\(`, 'gi');
      result = result.replace(regex, `${func}(`);
    });
    
    return result;
  }

  /**
   * Valida que una expresión sea válida
   */
  validateExpression(expression: string): { isValid: boolean; error?: string } {
    try {
      // Para evitar rechazar funciones válidas que no están definidas en x=0 o x=1
      // validamos compilando la expresión. Si la compilación falla, la expresión es inválida.
      this.compile(expression);
      return { isValid: true };
    } catch (error) {
      return { 
        isValid: false, 
        error: error instanceof Error ? error.message : 'Error de validación desconocido' 
      };
    }
  }
}

/**
 * Implementación del método de la secante para encontrar raíces de ecuaciones
 */
export class SecantMethod {
  private functionEvaluator: FunctionEvaluator;

  constructor() {
    this.functionEvaluator = new FunctionEvaluator();
  }

  /**
   * Encuentra la raíz de una función usando el método de la secante
   * @param func - La función como string (ej: "x^2 - 4")
   * @param x0 - Primer punto inicial
   * @param x1 - Segundo punto inicial
   * @param options - Opciones del método
   * @returns Resultado del método de la secante
   */
  solve(func: string, x0: number, x1: number, options: SecantOptions = {}): SecantResult {
    const {
      tolerance = 1e-10,
      maxIterations = 1000,
      verbose = false
    } = options;

    // Validaciones iniciales
    const validation = this.validateInputs(func, x0, x1, tolerance, maxIterations);
    if (!validation.isValid) {
      return {
        root: NaN,
        iterations: 0,
        error: Infinity,
        converged: false,
        message: validation.error!,
        iterationsData: []
      };
    }

    const iterationsData: Array<{
      iteration: number;
      x0: number;
      x1: number;
      fx0: number;
      fx1: number;
      x2: number;
      error: number;
    }> = [];

  let iteration = 0;
    let x2 = x1;
    try {
      // tolerancias absoluta y relativa
      const tolAbs = tolerance;
      const tolRel = Math.max(1e-12, tolerance);

      while (iteration < maxIterations) {
        // Evaluar la función en los puntos actuales
        const fx0 = this.functionEvaluator.evaluate(func, x0);
        const fx1 = this.functionEvaluator.evaluate(func, x1);

        // Si f(x1) ya es pequeño, lo consideramos raíz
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

        // Verificar división por cero con umbral relativo
        const denom = fx1 - fx0;
        const denomThreshold = Math.max(Number.EPSILON, Math.abs(fx1) * 1e-14, Math.abs(fx0) * 1e-14);
        if (Math.abs(denom) < denomThreshold) {
          return {
            root: NaN,
            iterations: iteration,
            error: Infinity,
            converged: false,
            message: 'División por cero: f(x1) - f(x0) ≈ 0. Los puntos iniciales pueden ser inadecuados.',
            iterationsData
          };
        }

        // Calcular el nuevo punto usando la fórmula de la secante
        x2 = x1 - fx1 * (x1 - x0) / denom;

        // Verificar si el resultado es válido
        if (!isFinite(x2)) {
          return {
            root: NaN,
            iterations: iteration,
            error: Infinity,
            converged: false,
            message: 'El método produjo un valor no finito. Los puntos iniciales pueden ser inadecuados.',
            iterationsData
          };
        }

        // Calcular errores absoluto y relativo
        const errAbs = Math.abs(x2 - x1);
        const errRel = Math.abs(errAbs / (Math.abs(x2) + Number.EPSILON));

        // Guardar datos de la iteración
        iterationsData.push({
          iteration: iteration + 1,
          x0,
          x1,
          fx0,
          fx1,
          x2,
          error: errAbs
        });

        if (verbose) {
          console.log(`Iteración ${iteration + 1}: x0=${x0}, x1=${x1}, x2=${x2}, errAbs=${errAbs}, errRel=${errRel}`);
        }

        // Detección de estancamiento: si no mejora respecto a hace varias iteraciones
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
              message: 'El método parece no converger o converge muy lentamente.',
              iterationsData
            };
          }
        }

        // Comprobar criterios de parada (absoluto, relativo o f(x) pequeño)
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

        // Actualizar puntos para la siguiente iteración
        x0 = x1;
        x1 = x2;
        iteration++;
      }

      // Si salimos por límite de iteraciones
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
        message: `Error durante la ejecución: ${error instanceof Error ? error.message : 'Error desconocido'}`,
        iterationsData
      };
    }
  }

  /**
   * Valida los parámetros de entrada
   */
  private validateInputs(
    func: string, 
    x0: number, 
    x1: number, 
    tolerance: number, 
    maxIterations: number
  ): { isValid: boolean; error?: string } {
    
    // Validar función
    if (!func || typeof func !== 'string') {
      return { isValid: false, error: 'La función debe ser una cadena no vacía' };
    }

    const funcValidation = this.functionEvaluator.validateExpression(func);
    if (!funcValidation.isValid) {
      return { isValid: false, error: `Función inválida: ${funcValidation.error}` };
    }

    // Validar puntos iniciales
    if (!isFinite(x0) || !isFinite(x1)) {
      return { isValid: false, error: 'Los puntos iniciales deben ser números finitos' };
    }

    if (Math.abs(x1 - x0) < Number.EPSILON) {
      return { isValid: false, error: 'Los puntos iniciales deben ser diferentes' };
    }

    // Validar tolerancia
    if (!isFinite(tolerance) || tolerance <= 0) {
      return { isValid: false, error: 'La tolerancia debe ser un número positivo' };
    }

    // Validar máximo de iteraciones
    if (!Number.isInteger(maxIterations) || maxIterations <= 0) {
      return { isValid: false, error: 'El máximo de iteraciones debe ser un entero positivo' };
    }

    return { isValid: true };
  }

  /**
   * Genera puntos iniciales sugeridos para una función
   */
  suggestInitialPoints(func: string, range: { min: number; max: number } = { min: -10, max: 10 }): number[] {
    const suggestions: number[] = [];
    const step = (range.max - range.min) / 20;

    try {
      let previousValue = this.functionEvaluator.evaluate(func, range.min);
      
      for (let x = range.min + step; x <= range.max; x += step) {
        const currentValue = this.functionEvaluator.evaluate(func, x);
        
        // Buscar cambios de signo
        if (previousValue * currentValue < 0) {
          suggestions.push(x - step, x);
        }
        
        previousValue = currentValue;
      }
      
      // Si no encontramos cambios de signo, sugerir algunos puntos por defecto
      if (suggestions.length === 0) {
        return [0, 1, -1, 2, -2].filter(x => x >= range.min && x <= range.max);
      }
      
      return suggestions.slice(0, 6); // Limitar a 6 sugerencias
    } catch {
      return [0, 1]; // Valores por defecto si hay error
    }
  }
}

// Exportar una instancia por defecto
export const secantCalculator = new SecantMethod();
