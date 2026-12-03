const Busqueda = require('../models/Busqueda');

async function consultarNasa(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
        const error = new Error('No se pudo consultar la biblioteca de la NASA.');
        error.status = response.status === 404 ? 404 : 502;
        throw error;
    }
    return response.json();
}

const realizarBusqueda = async (req, res) => { 
    try { 
        const { q } = req.query; 
        
        if (typeof q !== 'string' || q.trim() === "") {
            return res.status(400).json({ error: "Debe ingresar una palabra clave." }); 
        }

        const terminoLimpio = q.trim().toLowerCase();

        const urlNasa = `https://images-api.nasa.gov/search?q=${encodeURIComponent(terminoLimpio)}&media_type=image`; 
        const data = await consultarNasa(urlNasa);

        const items = (data.collection?.items || []).slice(0, 12).map(item => ({
            id: item.data?.[0]?.nasa_id,
            title: item.data?.[0]?.title,
            description: item.data?.[0]?.description,
            date: item.data?.[0]?.date_created,
            url: item.links ? item.links[0]?.href : null
        }));

        await Busqueda.findOneAndUpdate( 
            { termino: terminoLimpio }, 
            { termino: terminoLimpio }, 
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true } 
        );

        res.json({ 
            termino: terminoLimpio, 
            total: items.length, 
            resultados: items 
        });

    } catch (error) { 
        console.error("Error en búsqueda:", error.name);
        res.status(error.status || (error.name === 'TimeoutError' ? 504 : 500))
            .json({ error: "No se pudo completar la búsqueda. Intentá nuevamente." });
    } 
};

const obtenerHistorial = async (req, res) => { 
    try { 
        const historial = await Busqueda.find().sort({ updatedAt: -1 }).limit(10);       
        res.json(historial); 
    } catch (error) { 
        console.error("Error en historial:", error); 
        res.status(500).json({ error: "No se pudo obtener el historial." }); 
    } 
};

const obtenerImagen = async (req, res) => {
    const { id } = req.query;
    if (typeof id !== 'string' || !id.trim() || id.length > 200) {
        return res.status(400).json({ error: 'Debe ingresar un identificador de imagen válido.' });
    }
    try {
        const data = await consultarNasa(`https://images-api.nasa.gov/asset/${encodeURIComponent(id.trim())}`);
        const images = (data.collection?.items || []).map((item) => item.href).filter((href) => {
            try {
                const url = new URL(href);
                return url.protocol === 'https:' && url.hostname === 'images-assets.nasa.gov'
                    && /\.(jpe?g|png|webp)$/i.test(url.pathname);
            } catch { return false; }
        });
        const url = images.find((href) => /~orig\./i.test(href))
            || images.find((href) => /~large\./i.test(href)) || images[0];
        if (!url) return res.status(404).json({ error: 'No se encontró una imagen disponible.' });
        return res.json({ url });
    } catch (error) {
        console.error('Error al consultar la imagen:', error.name);
        return res.status(error.status || (error.name === 'TimeoutError' ? 504 : 502))
            .json({ error: 'No se pudo obtener la imagen de la NASA.' });
    }
};

module.exports = { 
    realizarBusqueda, 
    obtenerHistorial,
    obtenerImagen
};
