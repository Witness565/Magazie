import { ArticolRepository } from '../Repositories/ArticolRepository.js';

export const healthCheck = async (req, res) => {
    try {
        // Query the first articol to verify database connectivity
        const result = await ArticolRepository.getAllArticole(null, null, null, null, 1, 1);
        
        return res.status(200).json({
            status: 'OK',
            message: 'API is working',
            timestamp: new Date().toISOString(),
            database: {
                connected: true,
                firstArticol: result.data && result.data.length > 0 ? result.data[0] : null
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'ERROR',
            message: 'API is not working properly',
            timestamp: new Date().toISOString(),
            database: {
                connected: false
            },
            error: error.message
        });
    }
};
