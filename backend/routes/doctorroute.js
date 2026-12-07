import express from 'express'
import { doctorList, logindoctor, appointmentDcotor, appointmentCompleted, updateDoctorProfile ,appointmentCancel, doctorDashboard, doctorProfile  } from '../controllers/doctorController.js';
import authDoctor from '../middleware/authDoctor.js';




const doctorRouter = express.Router();

doctorRouter.get('/list', doctorList );
doctorRouter.post('/login', logindoctor)
doctorRouter.get('/appointments', authDoctor, appointmentDcotor );
doctorRouter.post('/complete-appointment', authDoctor, appointmentCompleted );
doctorRouter.post('/cancel-appointment', authDoctor, appointmentCancel );
doctorRouter.get('/dashboard', authDoctor, doctorDashboard )
doctorRouter.get('/profile', authDoctor ,  doctorProfile )
doctorRouter.post('/update-profile', authDoctor , updateDoctorProfile )



export default doctorRouter;