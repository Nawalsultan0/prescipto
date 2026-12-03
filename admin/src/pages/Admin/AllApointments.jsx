import { useContext } from "react"
import { AdminContext } from "../../context/AdminContext"
import { useEffect } from "react"


const AllApointments = () => {

  const {  aToken,appointments, setappointments,
    getAllAppointments} = useContext(AdminContext)

    useEffect(() => {
      
    if(aToken){
      getAllAppointments();
    }
  


    }, [aToken])
    

  return (
    <div>
     <p>All Appointments</p>
     <div>

     <div>
      <p>#</p>
      <p>Patient</p>
      <p>Age</p>
      <p>Date and Time</p>
      <p>Doctor</p>
      <p>Fees</p>
      <p>Actions</p>
     </div>

     </div>
    </div>
  )
}

export default AllApointments