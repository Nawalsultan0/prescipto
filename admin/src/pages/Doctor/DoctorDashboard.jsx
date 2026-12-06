import { useContext, useEffect } from "react"
import { doctorDashboard } from "../../../../backend/controllers/doctorController"


const DoctorDashboard = () => {
  
  const { dashData, setdashData,
     getDashboard, dToken} = useContext(doctorDashboard) 

     useEffect(() => {
       if(dToken){
        getDashboard()
       }
     }, [dToken])
     

  return (
    <div>DoctorDashboard</div>
  )
}

export default DoctorDashboard