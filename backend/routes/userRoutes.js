import express from  'express';
import { bookAppointment, cancelAppointment, getProfile, paymentStripe, verifyStripe  ,listAppointment, loginUser, registerUser, updateProfile } from '../controllers/userController.js';
import authUser from '../middleware/authUser.js';
import upload from '../middleware/multer.js'



const userRouter = express.Router();

userRouter.post('/register', registerUser )
userRouter.post('/login', loginUser )
userRouter.get('/get-profile', authUser ,getProfile )
userRouter.post('/update-profile', upload.single('image'), authUser , updateProfile )
userRouter.post('/booked-appointment',authUser, bookAppointment )
userRouter.get('/appointment',authUser, listAppointment)
userRouter.post('/cancel-appointment',authUser, cancelAppointment)
userRouter.post('/payment-stripe',authUser, paymentStripe)
userRouter.post('/verify-stripe',authUser, verifyStripe)
export default userRouter