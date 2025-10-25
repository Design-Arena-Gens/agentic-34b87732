import { useState, useEffect } from 'react'
import { Calendar, Clock, User, Phone, Mail, Stethoscope, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Doctor {
  id: string
  name: string
  specialty: string
}

interface Appointment {
  id: string
  doctor_id: string
  doctor_name: string
  patient_name: string
  patient_email: string
  patient_phone: string
  appointment_date: string
  appointment_time: string
  notes: string
  status: string
}

function App() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    doctor_id: '',
    patient_name: '',
    patient_email: '',
    patient_phone: '',
    appointment_date: '',
    appointment_time: '',
    notes: ''
  })

  useEffect(() => {
    fetchDoctors()
    fetchAppointments()
  }, [])

  useEffect(() => {
    if (formData.doctor_id && formData.appointment_date) {
      fetchAvailableSlots(formData.doctor_id, formData.appointment_date)
    }
  }, [formData.doctor_id, formData.appointment_date])

  const fetchDoctors = async () => {
    try {
      const response = await fetch(`${API_URL}/api/doctors`)
      const data = await response.json()
      setDoctors(data.doctors)
    } catch (err) {
      setError('Errore nel caricamento dei dottori')
    }
  }

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`${API_URL}/api/appointments`)
      const data = await response.json()
      setAppointments(data.appointments)
    } catch (err) {
      setError('Errore nel caricamento degli appuntamenti')
    }
  }

  const fetchAvailableSlots = async (doctorId: string, date: string) => {
    try {
      const response = await fetch(`${API_URL}/api/available-slots?doctor_id=${doctorId}&date=${date}`)
      const data = await response.json()
      setAvailableSlots(data.available_slots)
    } catch (err) {
      setError('Errore nel caricamento degli orari disponibili')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}/api/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Errore nella prenotazione')
      }

      setSuccess('Appuntamento prenotato con successo!')
      setFormData({
        doctor_id: '',
        patient_name: '',
        patient_email: '',
        patient_phone: '',
        appointment_date: '',
        appointment_time: '',
        notes: ''
      })
      fetchAppointments()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore nella prenotazione')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/appointments/${appointmentId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Errore nella cancellazione')
      }

      setSuccess('Appuntamento cancellato con successo!')
      fetchAppointments()
    } catch (err) {
      setError('Errore nella cancellazione dell\'appuntamento')
    }
  }

  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Stethoscope className="w-12 h-12 text-indigo-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">Studio Medico</h1>
          </div>
          <p className="text-gray-600 text-lg">Sistema di Prenotazione Appuntamenti</p>
        </div>

        <Tabs defaultValue="book" className="max-w-6xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="book" className="text-lg">
              <Plus className="w-5 h-5 mr-2" />
              Prenota Appuntamento
            </TabsTrigger>
            <TabsTrigger value="appointments" className="text-lg">
              <Calendar className="w-5 h-5 mr-2" />
              I Miei Appuntamenti
            </TabsTrigger>
          </TabsList>

          <TabsContent value="book">
            <Card className="shadow-xl">
              <CardHeader className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-t-lg">
                <CardTitle className="text-2xl">Prenota un Nuovo Appuntamento</CardTitle>
                <CardDescription className="text-indigo-100">
                  Compila il modulo per prenotare la tua visita
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {error && (
                  <Alert variant="destructive" className="mb-6">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                {success && (
                  <Alert className="mb-6 bg-green-50 border-green-200">
                    <AlertDescription className="text-green-800">{success}</AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="doctor" className="flex items-center text-base">
                        <Stethoscope className="w-4 h-4 mr-2 text-indigo-600" />
                        Seleziona Dottore
                      </Label>
                      <Select
                        value={formData.doctor_id}
                        onValueChange={(value) => setFormData({ ...formData, doctor_id: value })}
                        required
                      >
                        <SelectTrigger id="doctor" className="h-12">
                          <SelectValue placeholder="Scegli un dottore" />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.map((doctor) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              {doctor.name} - {doctor.specialty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="date" className="flex items-center text-base">
                        <Calendar className="w-4 h-4 mr-2 text-indigo-600" />
                        Data Appuntamento
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        min={getTodayDate()}
                        value={formData.appointment_date}
                        onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                        required
                        className="h-12"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time" className="flex items-center text-base">
                      <Clock className="w-4 h-4 mr-2 text-indigo-600" />
                      Orario Appuntamento
                    </Label>
                    <Select
                      value={formData.appointment_time}
                      onValueChange={(value) => setFormData({ ...formData, appointment_time: value })}
                      required
                      disabled={!formData.doctor_id || !formData.appointment_date}
                    >
                      <SelectTrigger id="time" className="h-12">
                        <SelectValue placeholder="Scegli un orario" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableSlots.length > 0 ? (
                          availableSlots.map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {slot}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="none" disabled>
                            Nessun orario disponibile
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center text-base">
                        <User className="w-4 h-4 mr-2 text-indigo-600" />
                        Nome Completo
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Mario Rossi"
                        value={formData.patient_name}
                        onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                        required
                        className="h-12"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center text-base">
                        <Mail className="w-4 h-4 mr-2 text-indigo-600" />
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="mario@example.com"
                        value={formData.patient_email}
                        onChange={(e) => setFormData({ ...formData, patient_email: e.target.value })}
                        required
                        className="h-12"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="flex items-center text-base">
                        <Phone className="w-4 h-4 mr-2 text-indigo-600" />
                        Telefono
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="333-1234567"
                        value={formData.patient_phone}
                        onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value })}
                        required
                        className="h-12"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-base">Note (opzionale)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Inserisci eventuali note o informazioni aggiuntive..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={4}
                      className="resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 text-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700"
                  >
                    {loading ? 'Prenotazione in corso...' : 'Prenota Appuntamento'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments">
            <Card className="shadow-xl">
              <CardHeader className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-t-lg">
                <CardTitle className="text-2xl">Appuntamenti Prenotati</CardTitle>
                <CardDescription className="text-indigo-100">
                  Visualizza e gestisci i tuoi appuntamenti
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {appointments.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 text-lg">Nessun appuntamento prenotato</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <Card
                        key={appointment.id}
                        className={`border-l-4 ${
                          appointment.status === 'confirmed'
                            ? 'border-l-green-500 bg-green-50'
                            : 'border-l-red-500 bg-red-50'
                        }`}
                      >
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start">
                            <div className="space-y-3 flex-1">
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={appointment.status === 'confirmed' ? 'default' : 'destructive'}
                                  className="text-sm"
                                >
                                  {appointment.status === 'confirmed' ? 'Confermato' : 'Cancellato'}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm text-gray-600 flex items-center">
                                    <Stethoscope className="w-4 h-4 mr-2" />
                                    <strong>Dottore:</strong>
                                  </p>
                                  <p className="ml-6">{appointment.doctor_name}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600 flex items-center">
                                    <User className="w-4 h-4 mr-2" />
                                    <strong>Paziente:</strong>
                                  </p>
                                  <p className="ml-6">{appointment.patient_name}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600 flex items-center">
                                    <Calendar className="w-4 h-4 mr-2" />
                                    <strong>Data:</strong>
                                  </p>
                                  <p className="ml-6">{appointment.appointment_date}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600 flex items-center">
                                    <Clock className="w-4 h-4 mr-2" />
                                    <strong>Orario:</strong>
                                  </p>
                                  <p className="ml-6">{appointment.appointment_time}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600 flex items-center">
                                    <Mail className="w-4 h-4 mr-2" />
                                    <strong>Email:</strong>
                                  </p>
                                  <p className="ml-6">{appointment.patient_email}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600 flex items-center">
                                    <Phone className="w-4 h-4 mr-2" />
                                    <strong>Telefono:</strong>
                                  </p>
                                  <p className="ml-6">{appointment.patient_phone}</p>
                                </div>
                              </div>
                              {appointment.notes && (
                                <div className="mt-3">
                                  <p className="text-sm text-gray-600">
                                    <strong>Note:</strong>
                                  </p>
                                  <p className="ml-0 mt-1 text-gray-700">{appointment.notes}</p>
                                </div>
                              )}
                            </div>
                            {appointment.status === 'confirmed' && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleCancelAppointment(appointment.id)}
                                className="ml-4"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Cancella
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
