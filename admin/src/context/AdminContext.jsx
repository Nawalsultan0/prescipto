import { createContext } from "react";
import { useState } from "react";
import axios from 'axios'
import {toast} from 'react-toastify'

export const AdminContext = createContext();

const AdminContextProvider = (props) =>{

  const [aToken, setaToken] = useState(localStorage.getItem('aToken')?localStorage.getItem('aToken'):'')
  
   const [doctors, setdoctors] = useState([])
    
   const [appointments, setappointments] = useState([])
    
  const backendUrl = import.meta.env.VITE_BACKEND_URL

  const getAllDoctors = async () =>{
    try {
        
        const {data} = await axios.post(backendUrl + '/api/admin/all-doctors',{},{headers:{aToken}}  )
        if(data.success){
            setdoctors(data.success)
                setdoctors(data.doctors)
                console.log(data.doctors) 
            
            }else{
            toast.error(data.message)        
            }
        }
        catch (error) {
        toast.error(error.message)
    }
  }

  const changeAvailability = async (docId) => {
    try {
        
        const {data} = await axios.post(backendUrl+'/api/admin/change-availability', {docId}, {headers:{aToken}})
        
         if(data.success){
            toast.success(data.message);
            getAllDoctors();
         }else{
              toast.error(data.message)       
         }

    } catch (error) {
     toast.error(error.message)   
    }
  }


  const getAllAppointments = async () => {
    try {
        const {data} = await axios.get(
            backendUrl +
            '/api/admin/appointments', 
            {headers:{aToken}}  );

            if(data.success){
                setappointments(data.appointments)
                 console.log(data.appointments)
            }else{
                toast.error(data.message)
            }
    } catch (error) {
      toast.error(error.message)      
    }
  }



    const value = {
    aToken, setaToken,
    backendUrl,
    doctors, 
    getAllDoctors , 
    changeAvailability,
    appointments, setappointments,
    getAllAppointments, 
}
return (
    <AdminContext.Provider value={value}  >
        {props.children}
    </AdminContext.Provider>
)
}

export default AdminContextProvider
