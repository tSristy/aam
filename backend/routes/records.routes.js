import { Router } from 'express';
import { PERMISSIONS as P } from '../config/permissions.js';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { listAdminEvents, listPublicEvents, updateEvent } from '../controllers/event.controller.js';
import {
  createPatient,
  deletePatient,
  getPatient,
  listDepartments,
  exportPatients,
  listPatients,
  registerPatient,
  updatePatient
} from '../controllers/patient.controller.js';
import {
  deleteSiteImage,
  listAdminSiteImages,
  listPublicSiteImages,
  reorderSiteImages,
  uploadSiteImages
} from '../controllers/site-image.controller.js';
import {
  deleteVolunteer,
  getVolunteer,
  listVolunteers,
  registerVolunteer,
  updateVolunteer
} from '../controllers/volunteer.controller.js';
import { deleteMessage, listMessages, listTopics, sendMessage, updateMessage } from '../controllers/message.controller.js';
import { requireAdmin, requirePermission as perm } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rate-limit.js';
import { uploadImage, uploadImages } from '../middleware/upload.js';
import { asyncHandler as h } from '../utils/async-handler.js';

const router = Router();
const auth = h(requireAdmin);

const formLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: Number(process.env.PUBLIC_FORM_RATE_LIMIT || 20),
  keyPrefix: 'forms',
  message: 'Too many submissions from this device. Please try again in a few minutes.'
});

// ---- public ----
router.get('/departments', h(listDepartments));
router.post('/patients', formLimiter, h(registerPatient));
router.post('/volunteers', formLimiter, uploadImage.single('photo'), h(registerVolunteer));
router.get('/events', h(listPublicEvents));
router.get('/site-images', h(listPublicSiteImages));
router.get('/message-topics', h(listTopics));
router.post('/messages', formLimiter, h(sendMessage));

// ---- admin ----
router.get('/admin/dashboard', auth, perm(P.DASHBOARD_VIEW), h(getDashboard));

router.get('/admin/messages', auth, perm(P.MESSAGES_MANAGE), h(listMessages));
router.patch('/admin/messages/:id', auth, perm(P.MESSAGES_MANAGE), h(updateMessage));
router.delete('/admin/messages/:id', auth, perm(P.MESSAGES_MANAGE), h(deleteMessage));

router.get('/admin/patients', auth, perm(P.PATIENTS_VIEW), h(listPatients));
// Must come before /admin/patients/:id.
router.get('/admin/patients/export', auth, perm(P.PATIENTS_VIEW), h(exportPatients));
router.post('/admin/patients', auth, perm(P.PATIENTS_CREATE), h(createPatient));
router.get('/admin/patients/:id', auth, perm(P.PATIENTS_VIEW), h(getPatient));
router.put('/admin/patients/:id', auth, perm(P.PATIENTS_UPDATE), h(updatePatient));
router.delete('/admin/patients/:id', auth, perm(P.PATIENTS_DELETE), h(deletePatient));

router.get('/admin/volunteers', auth, perm(P.VOLUNTEERS_MANAGE), h(listVolunteers));
router.get('/admin/volunteers/:id', auth, perm(P.VOLUNTEERS_MANAGE), h(getVolunteer));
router.put('/admin/volunteers/:id', auth, perm(P.VOLUNTEERS_MANAGE), uploadImage.single('photo'), h(updateVolunteer));
router.delete('/admin/volunteers/:id', auth, perm(P.VOLUNTEERS_MANAGE), h(deleteVolunteer));

// Field-level rules (title/location = Super Admin) are enforced in the controller.
router.get('/admin/events', auth, perm(P.EVENTS_VIEW), h(listAdminEvents));
router.put('/admin/events/:key', auth, perm(P.EVENTS_VIEW), h(updateEvent));

router.get('/admin/site-images', auth, perm(P.IMAGES_MANAGE), h(listAdminSiteImages));
router.post('/admin/site-images/:slot', auth, perm(P.IMAGES_MANAGE), uploadImages.array('images'), h(uploadSiteImages));
router.put('/admin/site-images/:slot/order', auth, perm(P.IMAGES_MANAGE), h(reorderSiteImages));
router.delete('/admin/site-images/image/:id', auth, perm(P.IMAGES_MANAGE), h(deleteSiteImage));

export default router;
