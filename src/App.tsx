import { useState, useCallback } from 'react'
import { SecantMethod } from './calculadora/calculadora'
import type { SecantResult, SecantOptions } from './calculadora/calculadora'

interface FormState {
  function: string;
  x0: string;
  x1: string;
  tolerance: string;
  maxIterations: string;
}

function App() {
  const [formState, setFormState] = useState<FormState>({
    function: 'x^2 - 4',
    x0: '1',
    x1: '3',
    tolerance: '0.0001',
    maxIterations: '100'
  });

  const [result, setResult] = useState<SecantResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [examples, setExamples] = useState(false);

  const secantMethod = new SecantMethod();

  const handleInputChange = (field: keyof FormState, value: string) => {
    setFormState(prev => ({ ...prev, [field]: value }));
  };

  const loadExample = (example: { func: string; x0: string; x1: string; description: string }) => {
    setFormState(prev => ({
      ...prev,
      function: example.func,
      x0: example.x0,
      x1: example.x1
    }));
    setExamples(false);
  };

  const calculateRoot = useCallback(async () => {
    setIsCalculating(true);
    setResult(null);

    try {
      // Simular un pequeño delay para UX
      await new Promise(resolve => setTimeout(resolve, 100));

      const options: SecantOptions = {
        tolerance: parseFloat(formState.tolerance) || 0.0001,
        maxIterations: parseInt(formState.maxIterations) || 100,
        verbose: false
      };

      const x0 = parseFloat(formState.x0);
      const x1 = parseFloat(formState.x1);

      const calcResult = secantMethod.solve(formState.function, x0, x1, options);
      setResult(calcResult);

    } catch (error) {
      setResult({
        root: NaN,
        iterations: 0,
        error: Infinity,
        converged: false,
        message: `Error: ${error instanceof Error ? error.message : 'Error desconocido'}`,
        iterationsData: []
      });
    } finally {
      setIsCalculating(false);
    }
  }, [formState, secantMethod]);

  const suggestPoints = () => {
    try {
      const suggestions = secantMethod.suggestInitialPoints(formState.function);
      if (suggestions.length >= 2) {
        setFormState(prev => ({
          ...prev,
          x0: suggestions[0].toString(),
          x1: suggestions[1].toString()
        }));
      }
    } catch (error) {
      console.error('Error generando sugerencias:', error);
    }
  };

  const predefinedExamples = [
    {
      func: 'x^2 - 4',
      x0: '1',
      x1: '3',
      description: 'Ecuación cuadrática: x² - 4 = 0'
    },
    {
      func: 'x^3 - 2*x - 5',
      x0: '2',
      x1: '3',
      description: 'Ecuación cúbica: x³ - 2x - 5 = 0'
    },
    {
      func: 'cos(x) - x',
      x0: '0',
      x1: '1',
      description: 'Ecuación trascendente: cos(x) - x = 0'
    },
    {
      func: 'exp(x) - 2',
      x0: '0',
      x1: '1',
      description: 'Ecuación exponencial: eˣ - 2 = 0'
    },
    {
      func: 'log(x) - 1',
      x0: '2',
      x1: '3',
      description: 'Ecuación logarítmica: ln(x) - 1 = 0'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Método de la Secante
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Encuentra raíces de ecuaciones numéricamente
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Parámetros de Entrada
            </h2>
            
            {/* Function Input */}
            <div className="mb-6">
              <label htmlFor="function" className="block text-sm font-medium text-gray-700 mb-2">
                Función f(x):
              </label>
              <input
                id="function"
                type="text"
                value={formState.function}
                onChange={(e) => handleInputChange('function', e.target.value)}
                placeholder="Ej: x^2 - 4, cos(x) - x, exp(x) - 2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-lg input-focus"
              />
              <p className="mt-1 text-sm text-gray-500">
                Usa 'x' como variable. Funciones: sin, cos, tan, exp, log, sqrt, pow, abs, etc.
              </p>
            </div>

            {/* Initial Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="x0" className="block text-sm font-medium text-gray-700 mb-2">
                  Punto inicial x₀:
                </label>
                <input
                  id="x0"
                  type="number"
                  step="any"
                  value={formState.x0}
                  onChange={(e) => handleInputChange('x0', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md input-focus"
                />
              </div>
              <div>
                <label htmlFor="x1" className="block text-sm font-medium text-gray-700 mb-2">
                  Punto inicial x₁:
                </label>
                <input
                  id="x1"
                  type="number"
                  step="any"
                  value={formState.x1}
                  onChange={(e) => handleInputChange('x1', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md input-focus"
                />
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="tolerance" className="block text-sm font-medium text-gray-700 mb-2">
                  Tolerancia:
                </label>
                <input
                  id="tolerance"
                  type="number"
                  step="any"
                  min="0"
                  value={formState.tolerance}
                  onChange={(e) => handleInputChange('tolerance', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md input-focus"
                />
              </div>
              <div>
                <label htmlFor="maxIterations" className="block text-sm font-medium text-gray-700 mb-2">
                  Máx. iteraciones:
                </label>
                <input
                  id="maxIterations"
                  type="number"
                  min="1"
                  value={formState.maxIterations}
                  onChange={(e) => handleInputChange('maxIterations', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md input-focus"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={calculateRoot}
                disabled={isCalculating || !formState.function}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {isCalculating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Calculando...
                  </>
                ) : (
                  <>
                    <span>📊</span>
                    Calcular Raíz
                  </>
                )}
              </button>
              <button
                onClick={suggestPoints}
                disabled={isCalculating || !formState.function}
                className="btn-secondary flex items-center justify-center gap-2"
              >
                <span>💡</span>
                Sugerir Puntos
              </button>
              <button
                onClick={() => setExamples(!examples)}
                className="btn-secondary flex items-center justify-center gap-2"
              >
                <span>📚</span>
                {examples ? 'Ocultar' : 'Ejemplos'}
              </button>
            </div>

            {/* Examples Panel */}
            {examples && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Ejemplos Predefinidos
                </h3>
                <div className="space-y-2">
                  {predefinedExamples.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => loadExample(example)}
                      className="w-full text-left p-3 border border-gray-200 rounded-md hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
                    >
                      <div className="font-mono text-primary-700 font-medium">
                        {example.func}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {example.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results Panel */}
          {result && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Resultado
              </h2>
              
              {/* Result Summary */}
              <div className={`p-4 rounded-lg mb-6 ${
                result.converged 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-yellow-50 border border-yellow-200'
              }`}>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">Raíz encontrada:</span>
                    <span className="font-mono text-lg font-bold text-gray-900">
                      {isFinite(result.root) ? result.root.toFixed(8) : 'No encontrada'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">Iteraciones:</span>
                    <span className="font-mono text-lg font-bold text-gray-900">
                      {result.iterations}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">Error:</span>
                    <span className="font-mono text-lg font-bold text-gray-900">
                      {result.error.toExponential(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">Estado:</span>
                    <span className={`font-semibold ${
                      result.converged ? 'text-green-700' : 'text-yellow-700'
                    }`}>
                      {result.converged ? '✅ Convergió' : '❌ No convergió'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Result Message */}
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
                <p className="text-blue-800 text-sm">
                  {result.message}
                </p>
              </div>

              {/* Iterations Table */}
              {result.iterationsData.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Iteraciones Detalladas
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">n</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">x₀</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">x₁</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">f(x₀)</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">f(x₁)</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">x₂</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {result.iterationsData.map((iter, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.iteration}</td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.x0.toFixed(6)}</td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.x1.toFixed(6)}</td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.fx0.toFixed(6)}</td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.fx1.toFixed(6)}</td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.x2.toFixed(6)}</td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{iter.error.toExponential(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              📖 Sobre el Método de la Secante
            </h3>
            <p className="text-gray-600 mb-4 max-w-3xl mx-auto">
              El método de la secante es un algoritmo iterativo para encontrar raíces de ecuaciones.
              A diferencia del método de Newton-Raphson, no requiere calcular la derivada de la función.
            </p>
            <div className="bg-gray-100 rounded-lg p-4 inline-block">
              <p className="font-mono text-sm text-gray-800">
                <strong>Fórmula:</strong> x₍ₙ₊₁₎ = xₙ - f(xₙ) × (xₙ - xₙ₋₁) / (f(xₙ) - f(xₙ₋₁))
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App
