# 🔢 Calculadora del Método de la Secante

Una aplicación web interactiva desarrollada con React y TypeScript que implementa el **método iterativo de la secante** para encontrar raíces de ecuaciones matemáticas.

## 🌟 Características Principales

- **Método Robusto**: Implementación completa del algoritmo de la secante con todas las validaciones matemáticas necesarias
- **Evaluador Seguro**: Parser de funciones que maneja cualquier ecuación matemática de forma segura
- **Interfaz Intuitiva**: UI moderna y responsiva con React
- **Validaciones Exhaustivas**: Control de convergencia, división por cero, y puntos iniciales válidos
- **Ejemplos Predefinidos**: Casos de prueba para diferentes tipos de ecuaciones
- **Resultados Detallados**: Visualización paso a paso de todas las iteraciones

## 🚀 Instalación y Uso

### Prerequisitos
- Node.js >= 18
- pnpm (recomendado) o npm

### Instalación
```bash
# Clonar el repositorio
git clone [url-del-repo]
cd calculadora-secante

# Instalar dependencias
pnpm install

# Ejecutar en modo desarrollo
pnpm dev

# Construir para producción
pnpm build
```

### Uso Básico
1. Ingresa una función matemática (ej: `x^2 - 4` o `e^x-3x`)
2. Especifica dos puntos iniciales x₀ y x₁
3. Ajusta la tolerancia y máximo de iteraciones si es necesario
4. Haz clic en "Calcular Raíz" para obtener el resultado

## ✍️ Notaciones Matemáticas Soportadas

La calculadora acepta múltiples notaciones para facilitar el ingreso de ecuaciones:

### Operadores Básicos
- **Suma**: `+` → Ejemplo: `x + 5`
- **Resta**: `-` → Ejemplo: `x - 3`
- **Multiplicación**: `*` → Ejemplo: `2*x` (también soporta `2x`)
- **División**: `/` → Ejemplo: `x/2`
- **Potencia**: `^` o `pow()` → Ejemplo: `x^2` o `pow(x, 2)`

### Constantes
- **Pi**: `pi` o `PI` → Convertido a `Math.PI`
- **e (Euler)**: `e` → Convertido a `Math.E`

### Funciones Trigonométricas
- `sin(x)`, `cos(x)`, `tan(x)`
- `asin(x)`, `acos(x)`, `atan(x)`, `atan2(y, x)`
- `sinh(x)`, `cosh(x)`, `tanh(x)`

### Funciones Exponenciales y Logarítmicas
- **Exponencial**: `exp(x)` → eˣ
- **Logaritmo natural**: `log(x)` → ln(x)
- **Logaritmo base 10**: `log10(x)`
- **Logaritmo base 2**: `log2(x)`

### Otras Funciones
- **Raíces**: `sqrt(x)`, `cbrt(x)`
- **Valor absoluto**: `abs(x)`
- **Redondeo**: `ceil(x)`, `floor(x)`, `round(x)`
- **Min/Max**: `min(a, b)`, `max(a, b)`

### Multiplicación Implícita
La calculadora reconoce automáticamente multiplicaciones implícitas:
- `3x` → `3*x`
- `2sin(x)` → `2*sin(x)`
- `(x+1)(x-1)` → `(x+1)*(x-1)`
- `e^x-3x` → `pow(E, x)-3*x`

### Ejemplos de Expresiones Válidas
```javascript
// Notación con ^
"x^2-4"           // Cuadrática
"2^x-8"           // Exponencial con base 2
"e^x-3x"          // e elevado a x menos 3x

// Notación con funciones
"exp(x)-2"        // Exponencial
"log(x)-1"        // Logaritmo natural
"sin(x)-x/2"      // Trigonométrica

// Notación mixta
"x^3-2x-5"        // Cúbica
"sqrt(x)-2"       // Raíz cuadrada
"2pi*x-1"         // Con constante pi
```

## 📚 Método de la Secante

### Teoría
El método de la secante es un algoritmo iterativo para encontrar raíces de ecuaciones numéricamente. A diferencia del método de Newton-Raphson, **no requiere calcular la derivada** de la función.

### Fórmula
```
x_{n+1} = x_n - f(x_n) * (x_n - x_{n-1}) / (f(x_n) - f(x_{n-1}))
```

### Ventajas
- No requiere derivada de la función
- Convergencia superlineal (orden ≈ 1.618)
- Aplicable a funciones complejas

### Limitaciones
- Requiere dos puntos iniciales
- Puede fallar si f(x₁) - f(x₀) ≈ 0
- No garantiza convergencia global

## 🔧 API del Calculadora

### Clase Principal: `SecantMethod`

```typescript
import { SecantMethod, SecantOptions } from './calculadora/calculadora';

const calculator = new SecantMethod();

// Resolver una ecuación
const result = calculator.solve(
  'x^2 - 4',  // función
  1,          // x₀
  3,          // x₁
  {           // opciones
    tolerance: 0.0001,
    maxIterations: 100,
    verbose: false
  }
);
```

### Resultado: `SecantResult`

```typescript
interface SecantResult {
  root: number;           // Raíz encontrada
  iterations: number;     // Número de iteraciones
  error: number;          // Error final
  converged: boolean;     // ¿Convergió?
  message: string;        // Mensaje descriptivo
  iterationsData: Array<{// Datos de cada iteración
    iteration: number;
    x0: number;
    x1: number;
    fx0: number;
    fx1: number;
    x2: number;
    error: number;
  }>;
}
```

## 📊 Casos de Prueba

### 1. Ecuación Cuadrática
```
Función: x^2 - 4
Puntos iniciales: x₀ = 1, x₁ = 3
Raíz esperada: x = 2
```

### 2. Ecuación Cúbica
```
Función: x^3 - 2*x - 5
Puntos iniciales: x₀ = 2, x₁ = 3
Raíz esperada: x ≈ 2.094551
```

### 3. Ecuación Trascendente
```
Función: cos(x) - x
Puntos iniciales: x₀ = 0, x₁ = 1
Raíz esperada: x ≈ 0.739085
```

### 4. Ecuación Exponencial
```
Función: exp(x) - 2
Puntos iniciales: x₀ = 0, x₁ = 1
Raíz esperada: x ≈ 0.693147 (ln(2))
```

### 5. Ecuación Logarítmica
```
Función: log(x) - 1
Puntos iniciales: x₀ = 2, x₁ = 3
Raíz esperada: x ≈ 2.718282 (e)
```

## 🛡️ Validaciones Implementadas

### Validación de Entrada
- ✅ Función debe ser una cadena no vacía
- ✅ Puntos iniciales deben ser números finitos y diferentes
- ✅ Tolerancia debe ser positiva
- ✅ Máximo de iteraciones debe ser entero positivo

### Validación de Función
- ✅ Sintaxis matemática válida
- ✅ No contiene código malicioso
- ✅ Solo funciones matemáticas permitidas

### Validación Durante Ejecución
- ✅ División por cero (f(x₁) - f(x₀) ≈ 0)
- ✅ Valores no finitos
- ✅ Detección de estancamiento
- ✅ Control de convergencia

## 🔍 Funciones Matemáticas Soportadas

### Trigonométricas
- `sin(x)`, `cos(x)`, `tan(x)`
- `asin(x)`, `acos(x)`, `atan(x)`, `atan2(y,x)`
- `sinh(x)`, `cosh(x)`, `tanh(x)`
- `asinh(x)`, `acosh(x)`, `atanh(x)`

### Logarítmicas y Exponenciales
- `log(x)` (logaritmo natural)
- `log10(x)`, `log2(x)`
- `exp(x)` (e^x)

### Potencias y Raíces
- `pow(x,y)` o `x^y`
- `sqrt(x)`, `cbrt(x)`

### Otras
- `abs(x)`, `floor(x)`, `ceil(x)`, `round(x)`
- `max(a,b)`, `min(a,b)`

### Constantes
- `PI`, `E`, `LN2`, `LN10`, `LOG2E`, `LOG10E`, `SQRT1_2`, `SQRT2`

## 🏗️ Arquitectura del Proyecto

```
src/
├── calculadora/
│   └── calculadora.ts     # Lógica del método de la secante
├── App.tsx                # Componente principal React
├── App.css                # Estilos de la aplicación
├── main.tsx               # Punto de entrada
└── index.css              # Estilos globales
```

### Componentes Principales

1. **`FunctionEvaluator`**: Evaluador seguro de funciones matemáticas
2. **`SecantMethod`**: Implementación del algoritmo de la secante
3. **`App`**: Interfaz React con formularios y visualización de resultados

## 🔒 Seguridad

- **Evaluación Segura**: No usa `eval()` directamente, sino `Function()` constructor con contexto limitado
- **Lista Blanca**: Solo funciones matemáticas permitidas
- **Validación de Entrada**: Filtrado de código potencialmente malicioso
- **Contexto Aislado**: Evaluación en entorno controlado

## 🎨 Personalización

### Modificar Tolerancia por Defecto
```typescript
const defaultOptions: SecantOptions = {
  tolerance: 1e-12,  // Mayor precisión
  maxIterations: 500
};
```

### Agregar Nuevas Funciones
```typescript
// En FunctionEvaluator.allowedFunctions
private allowedFunctions = [
  // ... funciones existentes
  'customFunction'
];
```

### Cambiar Tema Visual
Modifica las variables CSS en `App.css`:
```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

## 🤝 Contribuciones

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

Desarrollado con ❤️ para el curso de Matemáticas 4

---

### 📝 Notas de Desarrollo

- Usa TypeScript para type safety
- Implementa testing con Jest/Vitest
- Sigue las mejores prácticas de React
- Código documentado y limpio
- Responsive design para móviles