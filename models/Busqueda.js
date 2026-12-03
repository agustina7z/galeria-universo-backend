const mongoose = require('mongoose'); 
const BusquedaSchema = new mongoose.Schema( 
    { 
        termino: { 
            type: String, required: true, unique: true, // Evita duplicados 
            trim: true, 
            lowercase: true 
        } 
    }, 
    { 
        timestamps: true // Registra la fecha y hora de la búsqueda 
    } 
); 

module.exports = mongoose.model('Busqueda', BusquedaSchema);