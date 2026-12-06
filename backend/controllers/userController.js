
import 'dotenv/config';
import validator from 'validator';
import bcrypt from 'bcrypt';
import userModel from '../models/userModel.js';
import doctorModel from '../models/doctorModel.js';
import jwt from 'jsonwebtoken';
import {v2 as  cloudinary} from 'cloudinary'
import appointmentModel from '../models/appointmentModel.js';
//import razorpay from 'razorpay';
import Stripe from "stripe";


///api to register user

const registerUser = async (req,res)=>{
   
    try {
        const {name, email, password} = req.body;

        if(!name || !email || !password){
            return res.json({success:false, message:"missing Credentials" })
        }

        if(!validator.isEmail(email)){
        
        return res.json({success:false, message:"Enter a valid Email" })

        }
        if(password.length<8 ){
              return res.json({success:false, message:"Enter a strong password" })

        }

        /// validating  strong password

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        ////saved hashed password in the db using object 

        const userData = {
            name, 
            email,
            password:hashedPassword
        }
        
        ///save in the database

        const newUser = new userModel(userData);
        const user = await newUser.save();
        
        
        ////in the object we will get one ._id so we can create one token for that 
           const token = jwt.sign({id:user._id}, process.env.JWT_SECRET )
            return res.json({success:true, token});

    } catch (error) {
        console.log("error", error);
        return res.json({success: false, message:error.message})
    }


}

const loginUser = async (req,res) => {
    try {
        
    const { email, password} = req.body;
    const user = await userModel.findOne({email});
    if(!user){
        return res.json({success:false , message: "User does not exist"});
    }
      const isMatch = await bcrypt.compare(password,user.password)

      if(isMatch){
        const token = jwt.sign({id:user._id},process.env.JWT_SECRET )
        return res.json({success:true, token});
      }else{
        return res.json({success:false, message:"Invalid Credential"})
      }

    } catch (error) {
        console.log("error", error);
        return res.json({success: false, message:error.message})
    }
}

//api to get user profile data 
const getProfile = async (req, res) => {

    try {
        const userId = req.userId
        //will not get id from user user will send token by using that token we will get the user 
        //so that user id in the req.body 
        //so change header into user id we need middlwwaer
         
        const userData = await userModel.findById(userId).select('-password') 
         return res.json({success:true , userData})


    } catch (error) {
        console.log(error)
        return res.json({success:false, message:error.message}) 
    }
    
}

/// update the user profile

const updateProfile = async (req,res) => {
    try {
        const {name, phone, address, dob, gender} =req.body 
        const  userId = req.userId 
        
        const imageFile = req.file;


        if(!name || !phone || !address || !dob || !gender){
            return res.json({success:false, message:"Data Missing"});
        }
        
        ///parse adddress data into Json.parse so that we will get obj 
        await userModel.findByIdAndUpdate(userId,{name, phone, address:JSON.parse(address), dob,gender }) 
         
         //// if have img than upload it into cloudinary

         if(imageFile){

            const imageUpload = await cloudinary.uploader.upload(imageFile.path, {resource_type:'image'} )
             const imageUrl = imageUpload.secure_url;

            await userModel.findByIdAndUpdate(userId,{image:imageUrl});     


         }
        
          res.json({success: true , message:"Profile Updated"})

    } catch (error) {
        return res.json({success:false, message:error.message}) 
        
    }
}


///api to book appointment
const bookAppointment = async (req,res) => {
    try {
        const { docId,  slotDate, slotTime}=req.body;
        const userId = req.userId;
         
        const docData = await doctorModel.findById(docId).select('-password');

        if(!docData.available){
         return res.json ({success: false, message:'Doctor Not Available'})
        }
         
        let slots_booked = docData.slots_booked;

        ////cchecking forslots availability 
          
        if(slots_booked[slotDate]){
            if(slots_booked[slotDate].includes(slotTime) ){
                return res.json({success:false, message:'Doctor Slot not available' })
            }else{
                slots_booked[slotDate].push(slotTime)
            }
        }else{
            slots_booked[slotDate] = [];
            slots_booked[slotDate].push(slotTime)
        }
        
        const userData = await userModel.findById(userId).select('-password')
        
        /// not want the history of slots booked 
        delete docData.slots_booked;

        const appointmentData ={
            userId,
            docId,
            userData,
            docData,
            amount:docData.fees,
            slotTime,
            slotDate,
            date: Date.now()
        }

        const newAppointment = new appointmentModel(appointmentData);
        await newAppointment.save();

        ///// update new  slots data in doctors data 
        
        await doctorModel.findByIdAndUpdate(docId,{slots_booked})

        res.json({ success: true, message:'appointment Booked'})

    } catch (error) {
        console.log('error', error);
        return res.json({success:false, message:error.message })
    }
}


////get appointment of user for frontend  in my-appointment page 

const listAppointment = async (req,res) => {
    try {
        const userId = req.userId;
        const appointments = await appointmentModel.find({userId})
        return res.json({success:true, appointments})

    } catch (error) {
        console.log('error',error);
        return res.json({success:false,message:error.message});
    }
}

//Api  to cancel appoinntment 
const cancelAppointment = async (req,res) => {
    
    try {
        const {appointmentId} = req.body;
        const userId = req.userId
         
        const appointmentData  = await appointmentModel.findById(appointmentId)

  //// verify appointment user 

  if(appointmentData.userId !== userId ){
   return res.json({success:false, message:"Unauthorized action"})
  }

    await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true})

    // releasing doctor slot 

    const {docId, slotDate, slotTime} = appointmentData;

    const doctorData = await doctorModel.findById(docId)

    let slots_booked = doctorData.slots_booked;

    slots_booked[slotDate] = slots_booked[slotDate].filter( e => e !== slotTime)

    await doctorModel.findByIdAndUpdate(docId,{slots_booked})
    res.json({success:true, message: "Appointment Cancelled"})

    } catch (error) {
        console.log('error',error);
        return res.json({success:false,message:error.message});
    }

}

////Api to make payment of appointment using razorpay
{/*}
 const razorpayInstance = new razorpay({
    key_id:process.env.RAZORPAY_KEY_ID ,
    key_secret:process.env.RAZORPAY_KEY_SECRET
})
/*}
{/*
const onlinePayment = async (req,res) => {
    try {
        const {appointmentId} = req.body;
        const appointmentData = await appointmentModel.findById(appointmentId);
        if(!appointmentData || appointmentData.cancelled){
            return res.json ({success:false, message:" Appointment not found or cancelled"})

        }
        ///creating option for razorpay paymet
        const options ={
            amount:appointmentData.amount * 100,
            currency:process.env.CURRENCY || 'INR',
            receipt:String(appointmentId)
        }

        //creating order for paymet
        const order = await razorpayInstance.orders.create(options);
         return res.json({success:true, order})
  
    } catch (error) {
     console.log('error',error);
        return res.json({success:false,message:error.message});   
    }
}


const onlinePayment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData || appointmentData.cancelled) {
      return res.json({
        success: false,
        message: "Appointment not found or cancelled",
      });
    }

    const options = {
      amount: appointmentData.amount * 100,
      currency: process.env.CURRENCY || "INR",
      receipt: String(appointmentId),
    };

    try {
      const order = await razorpayInstance.orders.create(options);
      return res.json({ success: true, order });
    } catch (razorpayError) {
      console.log(
        "Razorpay order rejected (using mock order):",
        razorpayError?.statusCode || razorpayError
      );

      const mockOrder = {
        id: `order_mock_${Date.now()}`,
        entity: "order",
        amount: options.amount,
        amount_paid: 0,
        amount_due: options.amount,
        currency: options.currency,
        receipt: options.receipt,
        status: "created",
      };

      return res.json({ success: true, order: mockOrder, isMock: true });
    }
  } catch (error) {
    console.log("error", error);
    return res.json({ success: false, message: error.message });
  }
}; */}


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create checkout session
const paymentStripe = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const { origin } = req.headers;
    const appt = await appointmentModel.findById(appointmentId);

    if (!appt || appt.cancelled) {
      return res.json({ success: false, message: "Appointment not found or cancelled" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${origin}/my-appointment?success=true&appointmentId=${appt._id}`,
      cancel_url: `${origin}/my-appointment?success=false&appointmentId=${appt._id}`,
      line_items: [{
        price_data: {
          currency: (process.env.CURRENCY || "usd").toLowerCase(),
          product_data: { name: `Appointment with ${appt.docData.name}` },
          unit_amount: appt.amount * 100,
        },
        quantity: 1,
      }],
      
    });
   
    res.json({ success: true, session_url: session.url });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};   

// Verify payment after redirect

const verifyStripe = async (req, res) => {
  try {
    const { appointmentId, success } = req.body;
    if (success === "true") {
      const orderInfo = await appointmentModel.findByIdAndUpdate(appointmentId, { payment: true });
      //console.log("orderInfo", orderInfo); 
      return res.json({ success: true, message: "Payment Successful" });
    }
    res.json({ success: false, message: "Payment Failed" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
export {registerUser, loginUser, getProfile, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentStripe, verifyStripe };