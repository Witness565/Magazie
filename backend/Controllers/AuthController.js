// server/controllers/authController.js

// const jwt = require('jsonwebtoken');
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import { UtilizatorRepository } from '../Repositories/UtilizatorRepository.js';

// Secret key for JWT
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_in_production';

export const login = async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await UtilizatorRepository.gasesteUtilizatorDupaNumeUtilizator(username);

        if (!user) {
            return res.status(401).send({ msg: 'Invalid username or password' });
        }

        // Compare passwords with bcryptjs
        const isMatch = await bcryptjs.compare(password, user.Parola);
        if (!isMatch) {
            return res.status(401).send({ msg: 'Invalid username or password' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.Id, role: user.Rol },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.send({ token, role: user.Rol });
    } catch (err) {
        return res.status(500).send({ msg: 'Database error: ' + err });
    }
};
