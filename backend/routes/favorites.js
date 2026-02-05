const express = require('express');
const db = require('../database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


router.get('/', authMiddleware, (req, res) => {
  db.all(
    'SELECT symbol FROM favorites WHERE user_id = ? ORDER BY created_at DESC',
    [req.userId],
    (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Erro ao buscar favoritos' });
      }
      

      const symbols = rows.map(row => row.symbol);
      res.json(symbols);
    }
  );
});


router.post('/toggle', authMiddleware, (req, res) => {
  const { symbol } = req.body;
  
  if (!symbol) {
    return res.status(400).json({ error: 'Símbolo é obrigatório' });
  }
  
  const upperSymbol = symbol.toUpperCase();
  

  db.get(
    'SELECT id FROM favorites WHERE user_id = ? AND symbol = ?',
    [req.userId, upperSymbol],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Erro ao verificar favorito' });
      }
      
      if (row) {

        db.run(
          'DELETE FROM favorites WHERE user_id = ? AND symbol = ?',
          [req.userId, upperSymbol],
          (err) => {
            if (err) {
              console.error('Database error:', err);
              return res.status(500).json({ error: 'Erro ao remover favorito' });
            }
            

            db.all(
              'SELECT symbol FROM favorites WHERE user_id = ? ORDER BY created_at DESC',
              [req.userId],
              (err, rows) => {
                if (err) {
                  console.error('Database error:', err);
                  return res.status(500).json({ error: 'Erro ao buscar favoritos' });
                }
                
                const symbols = rows.map(row => row.symbol);
                res.json({
                  action: 'removed',
                  symbol: upperSymbol,
                  favorites: symbols
                });
              }
            );
          }
        );
      } else {
        db.run(
          'INSERT INTO favorites (user_id, symbol) VALUES (?, ?)',
          [req.userId, upperSymbol],
          (err) => {
            if (err) {
              console.error('Database error:', err);
              return res.status(500).json({ error: 'Erro ao adicionar favorito' });
            }
            
            db.all(
              'SELECT symbol FROM favorites WHERE user_id = ? ORDER BY created_at DESC',
              [req.userId],
              (err, rows) => {
                if (err) {
                  console.error('Database error:', err);
                  return res.status(500).json({ error: 'Erro ao buscar favoritos' });
                }
                
                const symbols = rows.map(row => row.symbol);
                res.json({
                  action: 'added',
                  symbol: upperSymbol,
                  favorites: symbols
                });
              }
            );
          }
        );
      }
    }
  );
});

module.exports = router;
