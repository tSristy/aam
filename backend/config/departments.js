// Medical departments offered on the appointment form.
// Edit this single list to add, rename or remove departments. The frontend
// loads it from GET /api/departments, and the API rejects any value that is
// not in it. Renaming a department does not change existing patient records.
export const DEPARTMENTS = Object.freeze([
  'Medicine',
  'Cardiology',
  'Eye (Ophthalmology)',
  'Gynecology & Obstetrics',
  'Pediatrics',
  'Orthopedics',
  'ENT (Ear, Nose & Throat)',
  'Dermatology',
  'Dental',
  'Neurology',
  'Psychiatry',
  'General Surgery',
  'Physiotherapy'
]);

export function isValidDepartment(value) {
  return DEPARTMENTS.includes(value);
}
