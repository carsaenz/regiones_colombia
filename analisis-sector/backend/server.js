const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const serverless = require('serverless-http');
require('dotenv').config(); // Cargar variables de entorno

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Conectado a MongoDB Atlas'))
  .catch(err => console.error('Error al conectar a MongoDB Atlas:', err));

// Definir un esquema y modelo para los datos
// Asumimos que los datos son un objeto JSON flexible
const DataSchema = new mongoose.Schema({}, { strict: false }); // Esquema flexible
const DataModel = mongoose.model('Data', DataSchema);

// Endpoint para obtener datos
app.get('/api/data', async (req, res) => {
  try {
    const data = await DataModel.find({}); // Obtener todos los documentos
    if (data.length === 0) {
      // Si no hay datos, puedes inicializar con un valor por defecto o devolver un array vacío
      return res.json([]);
    }
    res.json(data[0]); // Asumimos que solo hay un documento principal con todos los datos
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al leer datos de la base de datos');
  }
});

// Endpoint para actualizar datos
app.post('/api/data', async (req, res) => {
  const newData = req.body;
  try {
    // Buscar y actualizar el primer documento, o crearlo si no existe
    await DataModel.findOneAndUpdate({}, newData, { upsert: true, new: true });
    res.send({ message: 'Datos actualizados correctamente en la base de datos' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al escribir datos en la base de datos');
  }
});

module.exports.handler = serverless(app);

// Si no estamos en un entorno serverless (ej. desarrollo local), escuchar en un puerto
if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`Servidor backend escuchando en http://localhost:${port}`);
  });
}