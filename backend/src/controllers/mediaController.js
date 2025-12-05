const pool = require('../config/config');

// 1. ADICIONAR MÍDIA
exports.addMedia = async (req, res) => {
    try {
        const { user_id, title, type, year, status, poster } = req.body;

        if (!user_id) return res.status(400).json({ message: 'Erro: Usuário não identificado.' });

        // --- PROTEÇÃO CONTRA NULL ---
        // Se status vier vazio, usa 'planning'
        const safeStatus = status || 'planning'; 
        // -----------------------------

        // A. Verifica Duplicata
        const [existing] = await pool.promise().query(
            `SELECT m.id FROM media m 
             JOIN usermedia um ON m.id = um.media_id 
             WHERE um.user_id = ? AND m.title = ? AND m.media_type = ?`,
            [user_id, title, type]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: 'Este título já está na sua biblioteca!' });
        }

        // B. Insere na Media
        const [mediaResult] = await pool.promise().query(
            'INSERT INTO media (user_id, title, media_type, release_year, status, poster_url) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, title, type, year, safeStatus, poster] // Usa safeStatus
        );

        const mediaId = mediaResult.insertId;

        // C. Insere na UserMedia
        await pool.promise().query(
            'INSERT INTO usermedia (user_id, media_id, status) VALUES (?, ?, ?)',
            [user_id, mediaId, safeStatus] // Usa safeStatus aqui também!
        );

        console.log("Salvo com sucesso. ID:", mediaId);
        res.status(201).json({ message: 'Salvo com sucesso!', id: mediaId });

    } catch (error) {
        console.error("Erro ao salvar:", error);
        res.status(500).json({ message: 'Erro interno ao salvar.' });
    }
};

// 2. BUSCAR
// 2. BUSCAR BIBLIOTECA (Com Logs de Debug)
exports.getLibrary = async (req, res) => {
    try {
        const { user_id } = req.query; 
        
        console.log(`--- BUSCANDO BIBLIOTECA ---`);
        console.log(`ID recebido do site: ${user_id}`);

        if (!user_id || user_id === 'null' || user_id === 'undefined') {
            console.log("ERRO: ID inválido.");
            return res.status(400).json({ message: 'Usuário não identificado.' });
        }

        const sql = `
            SELECT m.id, m.title, m.media_type, m.release_year, m.poster_url, 
                   um.status, um.user_rating, um.user_notes
            FROM usermedia um
            JOIN media m ON um.media_id = m.id
            WHERE um.user_id = ?
            ORDER BY um.id DESC
        `;
        
        const [rows] = await pool.promise().query(sql, [user_id]);
        
        console.log(`Encontrados ${rows.length} itens no banco para o usuário ${user_id}.`);
        res.status(200).json(rows);

    } catch (error) {
        console.error("Erro SQL:", error);
        res.status(500).json({ message: 'Erro ao buscar biblioteca' });
    }
};

// 3. ATUALIZAR
exports.updateMedia = async (req, res) => {
    try {
        const { id } = req.params; 
        const { status, rating, comment, user_id } = req.body; 

        if (!user_id) return res.status(400).json({ message: 'Sem ID de usuário.' });

        // Proteção aqui também
        const safeStatus = status || 'planning';
        const safeRating = (rating === "" || rating === null) ? null : parseFloat(rating);
        const safeComment = comment || null;

        await pool.promise().query(
            'UPDATE usermedia SET status = ?, user_rating = ?, user_notes = ? WHERE user_id = ? AND media_id = ?',
            [safeStatus, safeRating, safeComment, user_id, id]
        );

        res.status(200).json({ message: 'Atualizado!' });
    } catch (error) {
        console.error("Erro update:", error);
        res.status(500).json({ message: 'Erro ao atualizar.' });
    }
};

// 4. REMOVER
exports.deleteMedia = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id } = req.query;

        if (!user_id) return res.status(400).json({ message: 'Sem ID de usuário.' });

        await pool.promise().query(
            'DELETE FROM usermedia WHERE user_id = ? AND media_id = ?',
            [user_id, id]
        );

        res.status(200).json({ message: 'Removido.' });
    } catch (error) {
        console.error("Erro delete:", error);
        res.status(500).json({ message: 'Erro ao remover.' });
    }
};