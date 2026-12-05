
import jwt from 'jsonwebtoken';




////Doctor authentication middleware
const authDoctor = async (req, res, next) => {
    
    try {
        const {dtoken} = req.headers;
        if(!dtoken){
            return res.json({success:false, message:'Not Authorized login Again'})
        }
        const token_decode = jwt.verify(dtoken,process.env.JWT_SECRET)

        req.docId = token_decode.id
        next();

    } catch (error) {
        console.log("error:" , error )
        return res.json({success:false, message:error.message })
    }

}

export default authDoctor