// Sample data from data/database.sql (made-up patients). Passwords are stored as SHA-256, never in plain text.
window.CC_SEED = {
 "services": [
  {
   "name": "General Consultation",
   "description": "Comprehensive health check and care planning.",
   "duration_minutes": 30,
   "price": 65.0,
   "id": 1
  },
  {
   "name": "Pediatric Visit",
   "description": "Child wellness visit with vaccination review.",
   "duration_minutes": 45,
   "price": 85.0,
   "id": 2
  },
  {
   "name": "Dermatology Session",
   "description": "Skin assessment and personalized treatment plan.",
   "duration_minutes": 40,
   "price": 120.0,
   "id": 3
  },
  {
   "name": "Nutrition Coaching",
   "description": "Diet analysis and custom nutrition plan.",
   "duration_minutes": 60,
   "price": 95.0,
   "id": 4
  },
  {
   "name": "Physical Therapy",
   "description": "Mobility assessment and rehab exercises.",
   "duration_minutes": 50,
   "price": 110.0,
   "id": 5
  }
 ],
 "staff": [
  {
   "name": "Dr. Maya Patel",
   "specialty": "Family Medicine",
   "bio": "Holistic primary care physician with 12 years of experience.",
   "id": 1
  },
  {
   "name": "Dr. Ethan Ross",
   "specialty": "Dermatology",
   "bio": "Board-certified dermatologist specializing in preventative care.",
   "id": 2
  },
  {
   "name": "Sofia Green",
   "specialty": "Nutritionist",
   "bio": "Registered dietician passionate about sustainable habits.",
   "id": 3
  }
 ],
 "appointments": [
  {
   "client_name": "Liam Carter",
   "client_email": "liam@example.com",
   "client_phone": "555-111-2222",
   "service_id": 1,
   "staff_id": 1,
   "appointment_date": "2025-11-21",
   "appointment_time": "10:00:00",
   "status": "Scheduled",
   "notes": "Prefers morning slots.",
   "created_by": 1,
   "id": 1
  },
  {
   "client_name": "Nora Hale",
   "client_email": "nora@example.com",
   "client_phone": "555-333-4444",
   "service_id": 3,
   "staff_id": 2,
   "appointment_date": "2025-11-22",
   "appointment_time": "13:30:00",
   "status": "Scheduled",
   "notes": null,
   "created_by": 1,
   "id": 2
  },
  {
   "client_name": "Elias Reed",
   "client_email": "elias@example.com",
   "client_phone": "555-555-6666",
   "service_id": 2,
   "staff_id": 1,
   "appointment_date": "2025-11-25",
   "appointment_time": "09:15:00",
   "status": "Completed",
   "notes": "Follow-up in 6 months.",
   "created_by": 2,
   "id": 3
  },
  {
   "client_name": "Ivy Shaw",
   "client_email": "ivy@example.com",
   "client_phone": "555-777-8888",
   "service_id": 4,
   "staff_id": 3,
   "appointment_date": "2025-11-26",
   "appointment_time": "11:45:00",
   "status": "Scheduled",
   "notes": "Vegetarian meal plan.",
   "created_by": 1,
   "id": 4
  },
  {
   "client_name": "Mateo Wolfe",
   "client_email": "mateo@example.com",
   "client_phone": "555-999-0000",
   "service_id": 5,
   "staff_id": 1,
   "appointment_date": "2025-11-27",
   "appointment_time": "15:00:00",
   "status": "Scheduled",
   "notes": null,
   "created_by": 2,
   "id": 5
  },
  {
   "client_name": "Quinn Blake",
   "client_email": "quinn@example.com",
   "client_phone": "555-121-3434",
   "service_id": 1,
   "staff_id": 1,
   "appointment_date": "2025-11-28",
   "appointment_time": "14:00:00",
   "status": "Cancelled",
   "notes": "Rescheduled via phone.",
   "created_by": 1,
   "id": 6
  },
  {
   "client_name": "Ari Lane",
   "client_email": "ari@example.com",
   "client_phone": "555-565-7878",
   "service_id": 3,
   "staff_id": 2,
   "appointment_date": "2025-11-29",
   "appointment_time": "09:45:00",
   "status": "Scheduled",
   "notes": null,
   "created_by": 1,
   "id": 7
  },
  {
   "client_name": "Nova Briggs",
   "client_email": "nova@example.com",
   "client_phone": "555-909-1010",
   "service_id": 4,
   "staff_id": 3,
   "appointment_date": "2025-12-01",
   "appointment_time": "16:15:00",
   "status": "Scheduled",
   "notes": null,
   "created_by": 1,
   "id": 8
  },
  {
   "client_name": "Ezra King",
   "client_email": "ezra@example.com",
   "client_phone": "555-232-4545",
   "service_id": 2,
   "staff_id": 1,
   "appointment_date": "2025-12-02",
   "appointment_time": "08:30:00",
   "status": "Completed",
   "notes": "Send lab results via portal.",
   "created_by": 2,
   "id": 9
  },
  {
   "client_name": "Lena Wade",
   "client_email": "lena@example.com",
   "client_phone": "555-676-7878",
   "service_id": 5,
   "staff_id": 1,
   "appointment_date": "2025-12-03",
   "appointment_time": "12:30:00",
   "status": "Scheduled",
   "notes": null,
   "created_by": 1,
   "id": 10
  }
 ],
 "users": [
  {
   "id": 1,
   "full_name": "Ava Thompson",
   "username": "admin",
   "role": "admin",
   "password_sha256": "174941575572dbf598943fbd5db98ce3ab5c8298f99cb2c4cd26e8161ea0d494"
  },
  {
   "id": 2,
   "full_name": "Leo Martinez",
   "username": "leo",
   "role": "staff",
   "password_sha256": "174941575572dbf598943fbd5db98ce3ab5c8298f99cb2c4cd26e8161ea0d494"
  }
 ]
};
