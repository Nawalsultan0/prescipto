import express from 'express'
import { doctorList, logindoctor, appointmentDcotor } from '../controllers/doctorController.js';
import authDoctor from '../middleware/authDoctor.js';




const doctorRouter = express.Router();

doctorRouter.get('/list', doctorList );
doctorRouter.post('/login', logindoctor)
doctorRouter.get('/appointments', authDoctor, appointmentDcotor )


export default doctorRouter;