const API_KEY = process.env.PAKASIR_API_KEY;
const SLUG = process.env.PAKASIR_SLUG;

export const Pakasir = {
  createInvoice: async (amount, customerName, notes) => {
    try {
      const response = await fetch('https://pakasir.com/api/v1/transaction/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          amount: amount,
          slug: SLUG,
          customer_name: customerName,
          notes: notes
        })
      });
      return await response.json();
    } catch (error) {
      console.error("Pakasir Create Error:", error);
      return { status: 'error', message: error.message };
    }
  },

  checkStatus: async (referenceId) => {
    try {
      const response = await fetch(`https://pakasir.com/api/v1/check-transaction/${referenceId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Accept': 'application/json'
        }
      });
      return await response.json();
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }
};
