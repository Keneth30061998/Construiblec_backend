const userController = require('../controllers/userController');
const passport = require('passport');

module.exports = (app, upload) => {

    app.post('/api/user/create', userController.register);
    app.post('/api/users/createWithImage', upload.array('image', 1), userController.registerWithImage);
    app.post('/api/users/login', userController.login);
}