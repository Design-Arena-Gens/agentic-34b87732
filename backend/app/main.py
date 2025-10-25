from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime, date, time
from typing import List, Optional
import uuid

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

appointments_db = {}
doctors_db = {
    "1": {"id": "1", "name": "Dr. Mario Rossi", "specialty": "Cardiologo"},
    "2": {"id": "2", "name": "Dr. Laura Bianchi", "specialty": "Dermatologo"},
    "3": {"id": "3", "name": "Dr. Giuseppe Verdi", "specialty": "Ortopedico"},
    "4": {"id": "4", "name": "Dr. Anna Ferrari", "specialty": "Pediatra"},
}

time_slots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"
]

class AppointmentCreate(BaseModel):
    doctor_id: str
    patient_name: str
    patient_email: str
    patient_phone: str
    appointment_date: str
    appointment_time: str
    notes: Optional[str] = ""

class AppointmentResponse(BaseModel):
    id: str
    doctor_id: str
    doctor_name: str
    patient_name: str
    patient_email: str
    patient_phone: str
    appointment_date: str
    appointment_time: str
    notes: str
    status: str

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/doctors")
async def get_doctors():
    return {"doctors": list(doctors_db.values())}

@app.get("/api/time-slots")
async def get_time_slots():
    return {"time_slots": time_slots}

@app.get("/api/appointments")
async def get_appointments(doctor_id: Optional[str] = None, date: Optional[str] = None):
    filtered_appointments = list(appointments_db.values())
    
    if doctor_id:
        filtered_appointments = [a for a in filtered_appointments if a["doctor_id"] == doctor_id]
    
    if date:
        filtered_appointments = [a for a in filtered_appointments if a["appointment_date"] == date]
    
    return {"appointments": filtered_appointments}

@app.post("/api/appointments", response_model=AppointmentResponse)
async def create_appointment(appointment: AppointmentCreate):
    existing = [
        a for a in appointments_db.values()
        if a["doctor_id"] == appointment.doctor_id
        and a["appointment_date"] == appointment.appointment_date
        and a["appointment_time"] == appointment.appointment_time
        and a["status"] == "confirmed"
    ]
    
    if existing:
        raise HTTPException(status_code=400, detail="Questo orario è già prenotato")
    
    if appointment.doctor_id not in doctors_db:
        raise HTTPException(status_code=404, detail="Dottore non trovato")
    
    appointment_id = str(uuid.uuid4())
    doctor = doctors_db[appointment.doctor_id]
    
    new_appointment = {
        "id": appointment_id,
        "doctor_id": appointment.doctor_id,
        "doctor_name": doctor["name"],
        "patient_name": appointment.patient_name,
        "patient_email": appointment.patient_email,
        "patient_phone": appointment.patient_phone,
        "appointment_date": appointment.appointment_date,
        "appointment_time": appointment.appointment_time,
        "notes": appointment.notes,
        "status": "confirmed"
    }
    
    appointments_db[appointment_id] = new_appointment
    return new_appointment

@app.delete("/api/appointments/{appointment_id}")
async def cancel_appointment(appointment_id: str):
    if appointment_id not in appointments_db:
        raise HTTPException(status_code=404, detail="Appuntamento non trovato")
    
    appointments_db[appointment_id]["status"] = "cancelled"
    return {"message": "Appuntamento cancellato con successo"}

@app.get("/api/available-slots")
async def get_available_slots(doctor_id: str, date: str):
    if doctor_id not in doctors_db:
        raise HTTPException(status_code=404, detail="Dottore non trovato")
    
    booked_times = [
        a["appointment_time"] for a in appointments_db.values()
        if a["doctor_id"] == doctor_id
        and a["appointment_date"] == date
        and a["status"] == "confirmed"
    ]
    
    available = [slot for slot in time_slots if slot not in booked_times]
    return {"available_slots": available}
