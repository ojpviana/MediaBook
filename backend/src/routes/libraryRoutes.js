const express = require('express');
const router = express.Router();
const pool = require('../config/config.js');

// Rota para ADICIONAR um novo item à biblioteca
// POST /api/library
router.post('/', async (req, res) => {
    try {
        const { userId, mediaId, title, mediaType, poster_url, release_year, status } = req.body;

        // 1. Check if media exists by tmdb_id
        let [mediaRows] = await pool.promise().query('SELECT id FROM media WHERE tmdb_id = ?', [mediaId]);
        let internalMediaId;

        if (mediaRows.length > 0) {
            // Media exists
            internalMediaId = mediaRows[0].id;
        } else {
            // Media does not exist, insert it
            const [newMedia] = await pool.promise().query(
                'INSERT INTO media (tmdb_id, title, media_type, poster_url, release_year) VALUES (?, ?, ?, ?, ?)',
                [mediaId, title, mediaType, poster_url, release_year]
            );
            internalMediaId = newMedia.insertId;
        }

        // 2. Check if the user-media relationship already exists
        const [userMediaRows] = await pool.promise().query(
            'SELECT id FROM usermedia WHERE user_id = ? AND media_id = ?',
            [userId, internalMediaId]
        );

        if (userMediaRows.length > 0) {
            return res.status(409).json({ message: 'Item já está na sua biblioteca.' });
        }

        // 3. Insert into usermedia
        const statusMap = {
            planning: 'Planejando',
            watching: 'Em Andamento',
            completed: 'Concluído',
            paused: 'Abandonado'
        };
        const dbStatus = statusMap[status] || status;

        await pool.promise().query(
            'INSERT INTO usermedia (user_id, media_id, status) VALUES (?, ?, ?)',
            [userId, internalMediaId, dbStatus]
        );

        res.status(201).json({ message: 'Item adicionado com sucesso!' });

    } catch (err) {
        console.error('Erro ao adicionar item:', err);
        res.status(500).json({ message: 'Erro ao adicionar item à biblioteca.' });
    }
});

// Rota para BUSCAR todos os itens da biblioteca de um usuário
// GET /api/library/:userId
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const query = `
            SELECT 
                m.id, m.title, m.poster_url, m.media_type, m.release_year,
                um.status, um.user_rating, um.id as user_media_id, um.user_notes
            FROM usermedia um
            JOIN media m ON um.media_id = m.id
            WHERE um.user_id = ?
            ORDER BY um.id DESC
        `;
        
        const [results] = await pool.promise().query(query, [userId]);
        res.json(results);
    } catch (err) {
        console.error('Erro ao buscar itens da biblioteca:', err);
        res.status(500).json({ message: 'Erro no servidor ao buscar itens.' });
    }
});

// Rota para ATUALIZAR um item (status, nota, comentário)
// PUT /api/library/:id
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { status, rating, comment } = req.body;

    const statusMap = {
        planning: 'Planejando',
        watching: 'Em Andamento',
        completed: 'Concluído',
        paused: 'Abandonado'
    };
    const dbStatus = statusMap[status] || status;

    const query = 'UPDATE usermedia SET status = ?, user_rating = ?, user_notes = ? WHERE id = ?';

    pool.query(query, [dbStatus, rating, comment, id], (err, results) => {
        if (err) {
            console.error('Erro ao atualizar item:', err);
            return res.status(500).json({ message: 'Erro ao atualizar item.' });
        }
        res.json({ message: 'Item atualizado com sucesso!' });
    });
});

// Rota para DELETAR um item da biblioteca
// DELETE /api/library/:id
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM usermedia WHERE id = ?';

    pool.query(query, [id], (err, results) => {
        if (err) {
            console.error('Erro ao deletar item:', err);
            return res.status(500).json({ message: 'Erro ao deletar item.' });
        }
        res.json({ message: 'Item removido com sucesso!' });
    });
});

module.exports = router;