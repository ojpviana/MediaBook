const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');

router.get('/library', mediaController.getLibrary);

// Novas Rotas
router.put('/update/:id', mediaController.updateMedia);   // Para editar status/nota
router.delete('/delete/:id', mediaController.deleteMedia); // Para remover

module.exports = router;