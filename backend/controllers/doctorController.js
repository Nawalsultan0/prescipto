import doctorModel from "../models/doctorModel.js";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";
import appointmentModel from '../models/appointmentModel.js';
import userModel from '../models/userModel.js';

const changeAvailability = async (req, res) => {

    try {
      const docId = req.docId;

      const docData = await doctorModel.findById({docId});
      await doctorModel.findByIdAndUpdate(docId,{available: !docData.available })
      res.json({success:true, message:"Availiability changed" })

        
    } catch (error) {
        console.log(error);
        return res.json({success: false, message: error.message})
    }
    
}


const doctorList = async (req, res) => {
try{
     const doctors = await doctorModel.find({}).select(['-password','-email']);
      return res.json({success:true, doctors })
    } 

catch (error){
console.log(error);
        return res.json({success: false, message: error.message})
    }
}

///API for doctor login
const logindoctor =async (req, res)=>{
    
    try{
      const {email, password} = req.body;
      const doctor = await doctorModel.findOne({email});
      if(!doctor){
        return res.json({success:false, message:"Invalid Credentials"})
      }

      const isMatch = await bcrypt.compare(password, doctor.password);

      if(isMatch){
        const token = jwt.sign({id:doctor._id}, process.env.JWT_SECRET)
        res.json({success:true, token})
      }else{
        return res.json({success:false, message:"Invalid Credentials"})
      }

    }catch (error){
      console.log(error);
        return res.json({success: false, message: error.message})
    }

}

///API to get doctor appointments for doctor pannel 

const appointmentDcotor = async (req,res)=>{
  try{
     const docId  = req.docId;
     const appointments = await appointmentModel.find({docId})

     return res.json({success:true, appointments});

  }catch (error){
      console.log(error);
        return res.json({success: false, message: error.message})
    }

}

//api to  mark appointment completed for doctor pannel

const appointmentCompleted = async (req,res)=>{
  try{
    
    const {appointmentId} = req.body;
    const docId = req.docId;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if(appointmentData && appointmentData.docId === docId){
      await appointmentModel.findByIdAndUpdate(appointmentId, {isCompleted:true})
      return res.json({success:true, message:"Appointment Completed"})
    }else{
      return res.json({success:false, message:"Mark Failed"})
    }

  }catch (error){
      console.log(error);
        return res.json({success: false, message: error.message})
    }
}


const appointmentCancel = async (req,res)=>{
  try{
    
    const {appointmentId} = req.body;
    const docId = req.docId;

    const appointmentData = await appointmentModel.findById(appointmentId);

    if(appointmentData && appointmentData.docId === docId){
      await appointmentModel.findByIdAndUpdate(appointmentId, {cancelled:true})
      return res.json({success:true, message:"Appointment Cancelled"})
    }else{
      return res.json({success:false, message:"Cancelled Failed"})
    }

  }catch (error){
      console.log(error);
        return res.json({success: false, message: error.message})
    }
}


//API to get dashboard data for doctor pannel

const doctorDashboard = async (req,res)=>{
  try{
     const docId = req.docId;


     const appointments = await appointmentModel.find({docId});
     
     // calculate earnings for doctor

     let earnings = 0; 

      appointments.map((item)=>{
        if(item.isCompleted || item.payment){
          earnings +=item.amount;
        }
      })
      ///calculate total number of patients 
      let patients =[];

      appointments.map((item)=>{
        if(!patients.includes(item.userId)){
          patients.push(item.userId)
        } 
         }) 

        const dashData = {
          earnings,
          appointments:appointments.length,
          patients: patients.length,
          latestAppointments:appointments.reverse().slice(0,5)
        }
        
         res.json({success:true,dashData});
     
  }
catch(error){
 console.log(error);
 return res.json({success:false, message:error.message});
}
}

///API to get doctor profile for doctor pannel 

const doctorProfile = async (req,res) =>{
  try{
     const docId = req.docId;
     
     const profileData = await doctorModel.findById(docId).select('-password');
     
     return res.json({success:true, profileData });

  }catch(error){
    console.log(error);
    return res.json({success:false, message: error.message});
  }
}
 const updateDoctorProfile = async (req,res) =>{
  try {
    const docId = req.docId;
    const  {name, address, available, fees } = req.body;

    await doctorModel.findByIdAndUpdate(docId ,{name, address, available, fees})
    
    return res.json({success:true, message: "Profile Updated "})

    
  } catch (error) {
   console.log(error);
    return res.json({success:false, message: error.message}); 
  }
 }

export {changeAvailability,
     doctorList, logindoctor, 
     appointmentDcotor, appointmentCompleted, 
     appointmentCancel, doctorDashboard, 
     doctorProfile, updateDoctorProfile}