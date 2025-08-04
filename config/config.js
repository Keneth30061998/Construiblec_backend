const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Keneth1998',
    database: 'bd_construiblec',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000,
    
});

module.exports = pool;