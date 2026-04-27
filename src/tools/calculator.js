export const calculatorDeclaration = {
  name: 'calculate',
  description: 'Evaluates a mathematical expression and returns the result. Use this to sum up trip costs, calculate per-person budgets, or compute duration arithmetic.',
  parameters: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: 'A safe math expression e.g. "1500 + 2300 * 2 + 450 / 3"'
      }
    },
    required: ['expression']
  }
};

export function calculatorExecutor({ expression }) {
  // Safe parser — only allows numbers and math operators
  if (!/^[\d\s\+\-\*\/\(\)\.]+$/.test(expression)) {
    return { error: 'Invalid expression — only numbers and operators allowed' };
  }
  try {
    const result = Function(`"use strict"; return (${expression})`)();
    return { expression, result };
  } catch {
    return { error: 'Could not evaluate expression' };
  }
}
