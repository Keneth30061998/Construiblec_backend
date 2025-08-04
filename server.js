const express = require('express');
const app = express();
const http = require('http');
const logger = require('morgan');
const server = http.createServer(app);
const cors = require('cors');
const passport = require('passport');
const multer = require('multer');

//Importacion de las rutas
const userRoutes = require('./routes/userRoutes');
const propiedadRoutes = require('./routes/propiedadRoutes');
//Eleccion de puerto
const port = process.env.PORT || 3000;

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({
    extended: true
}));

app.use(cors());
app.use(passport.initialize());


require('./config/passport')(passport);

app.disable('x-powered-by');

app.set('port', port);

const upload = multer({
    storage: multer.memoryStorage()
});

//Llamado de las rutas
userRoutes(app, upload);
propiedadRoutes(app);

server.listen(3000, '192.168.100.110' || 'localhost', function(){
    console.log('Aplicacion de node js ' + port + 'iniciando...');
});

app.get('/', (req, res)=>{
    res.send('Ruta raiz del backend - repaso hackaton');
});

//Error handler
app.use((err, req, res, next) => {
    console.log(err);
    res.status(err.status || 500).send(err.stack);
});