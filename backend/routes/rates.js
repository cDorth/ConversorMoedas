const express = require('express');
const axios = require('axios');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

let ratesCache = {};

const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

const cleanCache = () => {
  const now = Date.now();
  for (const key in ratesCache) {
    if (now - ratesCache[key].timestamp > CACHE_DURATION) {
      delete ratesCache[key];
    }
  }
};

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { symbols = 'USD,EUR,GBP', to = 'BRL' } = req.query;
    
    const cacheKey = `symbols=${symbols}&to=${to}`;
    
    const now = Date.now();
    
    if (ratesCache[cacheKey] && (now - ratesCache[cacheKey].timestamp < CACHE_DURATION)) {
      console.log(`Serving rates from cache for key: ${cacheKey}`);
      return res.json(ratesCache[cacheKey].data);
    }
    
    if (Math.random() < 0.1) cleanCache();

    const symbolsArray = symbols.split(',').map(s => s.trim().toUpperCase());
    
    try {
      const response = await axios.get(
        `http://api.exchangerate.host/live`,
        {
          params: {
            access_key: process.env.API_TOKEN,
            currencies: `${symbols},${to}`,
            source: 'USD',
            format: 1
          }
        }
      );
      
      if (response.data && response.data.success && response.data.quotes) {
        const quotes = response.data.quotes;
        const targetRate = quotes[`USD${to}`]; 
        
        if (!targetRate) {
          throw new Error(`Taxa para ${to} não encontrada`);
        }

        const rates = symbolsArray.map(symbol => {
          let rate;
          const sourceQuote = quotes[`USD${symbol}`]; 
          
          if (symbol === 'USD') {
            rate = targetRate;
          } else if (sourceQuote) {
            rate = targetRate / sourceQuote;
          } else {
            return {
              symbol: symbol,
              to: to,
              rate: null,
              error: 'Indisponível'
            };
          }
          
          return {
            symbol: symbol,
            to: to,
            rate: rate.toFixed(2)
          };
        });
        
        ratesCache[cacheKey] = {
          data: rates,
          timestamp: now
        };
        
        return res.json(rates);
      } else {
        console.error('API Error Response:', response.data);
        
        if (ratesCache[cacheKey]) {
            console.log('API failed, serving stale cache');
            return res.json(ratesCache[cacheKey].data);
        }
        
        throw new Error(response.data.error?.info || 'Falha na resposta da API');
      }
    } catch (apiError) {
      console.error('External API Error:', apiError.response?.data || apiError.message);
      
      if (ratesCache[cacheKey]) {
          console.log('API Error, serving stale cache');
          return res.json(ratesCache[cacheKey].data);
      }
      
      const errorRates = symbolsArray.map(symbol => ({
        symbol: symbol,
        to: to,
        rate: null,
        error: 'Indisponível (Erro API)'
      }));
      return res.json(errorRates);
    }
  } catch (error) {
    console.error('Error in rates endpoint:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

module.exports = router;


router.get('/', authMiddleware, async (req, res) => {
  try {
    const { symbols = 'USD,EUR,GBP', to = 'BRL' } = req.query;
    
    const symbolsArray = symbols.split(',').map(s => s.trim().toUpperCase());
    
    const ratesPromises = symbolsArray.map(async (symbol) => {
      try {
        const response = await axios.get(
          `https://api.exchangerate.host/latest`,
          {
            params: {
              base: symbol,
              symbols: to,
              access_key: process.env.API_TOKEN
            }
          }
        );
        
        if (response.data && response.data.success && response.data.rates && response.data.rates[to]) {
          return {
            symbol: symbol,
            to: to,
            rate: response.data.rates[to].toFixed(2)
          };
        } else {
          try {
            const convertResponse = await axios.get(
              `https://api.exchangerate.host/convert`,
              {
                params: {
                  from: symbol,
                  to: to,
                  amount: 1,
                  access_key: process.env.API_TOKEN
                }
              }
            );
            
            if (convertResponse.data && convertResponse.data.success && convertResponse.data.result) {
              return {
                symbol: symbol,
                to: to,
                rate: convertResponse.data.result.toFixed(2)
              };
            }
          } catch (convertError) {
            console.error(`Convert API error for ${symbol}:`, convertError.response?.data || convertError.message);
          }
          
          console.error(`Invalid response for ${symbol}:`, response.data);
          return {
            symbol: symbol,
            to: to,
            rate: null,
            error: 'Dados não disponíveis'
          };
        }
      } catch (error) {
        console.error(`Error fetching rate for ${symbol}:`, error.response?.data || error.message);
        return {
          symbol: symbol,
          to: to,
          rate: null,
          error: 'Erro ao buscar cotação'
        };
      }
    });
    
    const rates = await Promise.all(ratesPromises);
    
    res.json(rates);
  } catch (error) {
    console.error('Error in rates endpoint:', error);
    res.status(500).json({ error: 'Erro ao buscar cotações' });
  }
});

module.exports = router;

