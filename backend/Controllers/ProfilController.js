import { Roles } from '../Helpers/Types.js';
import { ProfilRepository } from '../Repositories/ProfilRepository.js';

export const vizualizeazaListaProfile = async (req, res) => {
    if (req.userRole !== Roles.Admin) {
        return res.status(403).send({ msg: 'Access denied' });
    }

    try {
        const search = req.query.search || '';
        const profile = await ProfilRepository.vizualizeazaListaProfile(search);
        res.send(profile);
    } catch (err) {
        return res.status(500).send({ msg: 'Database error: ' + err });
    }
}