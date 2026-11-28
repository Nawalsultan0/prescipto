
import validator from 'validator';
import bcrypt from 'bcrypt';
import userModel from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import {v2 as  cloudinary} from 'cloudinary'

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
    const user = await userModel.findOne({email})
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
         return res.json({success: true , userData})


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

             await userModel.findByIdAndUpdate(userId,{image:imageUrl})


         }
          res.json({success: true , message:"Profile Updated"})

    } catch (error) {
        return res.json({success:false, message:error.message}) 
        
    }
}


export {registerUser, loginUser, getProfile, updateProfile  };