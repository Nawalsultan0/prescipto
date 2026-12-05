import axios from "axios";
import { createContext } from "react";
import { useState } from "react";
import { toast } from "react-toastify";

export const DoctorContext = createContext();

const DoctorContextProvider = (props) =>{


    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const [dToken, setdToken] = useState(localStorage.getItem('dToken')?localStorage.getItem('dToken'):'');

      const [appointments, setappointments] = useState([])


      const getAppointments = async () => {
        try {
            
            const {data} = await axios.get(backendUrl+'/api/doctor/appointments'  ,{headers:{dToken}} )
            if(data.success){
            
                setappointments(data.appointments.reverse());
                console.log(data.appointments.reverse());

            }else{
                toast.error(data.message);
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
      }


    const value = {
     backendUrl, 
     dToken,setdToken, 
     getAppointments,
     appointments, setappointments
}
return (
    <DoctorContext.Provider value={value}  >
        {props.children}
    </DoctorContext.Provider>
)
}

export default DoctorContextProvider
