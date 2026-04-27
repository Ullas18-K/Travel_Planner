import axios from 'axios';

export const currencyConverterDeclaration = {
  name: 'convert_currency',
  description: 'Converts an amount from one currency to another using live exchange rates. Use this to convert destination prices to the user\'s home currency (INR by default).',
  parameters: {
    type: 'object',
    properties: {
      amount: { type: 'number', description: 'The amount to convert' },
      from_currency: { type: 'string', description: 'Source currency code e.g. USD, EUR, JPY' },
      to_currency: { type: 'string', description: 'Target currency code e.g. INR' }
    },
    required: ['amount', 'from_currency', 'to_currency']
  }
};

export async function currencyConverterExecutor({ amount, from_currency, to_currency }) {
  try {
    const key = process.env.EXCHANGERATE_API_KEY;
    const url = `https://v6.exchangerate-api.com/v6/${key}/pair/${from_currency}/${to_currency}/${amount}`;
    const res = await axios.get(url);
    return {
      from: `${amount} ${from_currency}`,
      to: `${res.data.conversion_result.toFixed(2)} ${to_currency}`,
      rate: res.data.conversion_rate
    };
  } catch (err) {
    return { error: `Currency conversion failed: ${err.message}` };
  }
}
