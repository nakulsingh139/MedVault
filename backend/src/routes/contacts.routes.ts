import { Router } from 'express';
import { contactsController } from '../controllers/contacts.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createContactSchema, updateContactSchema } from '../validators/contacts.validator';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => contactsController.getContacts(req, res, next));
router.post('/', validate(createContactSchema), (req, res, next) => contactsController.createContact(req, res, next));
router.put('/:id', validate(updateContactSchema), (req, res, next) => contactsController.updateContact(req, res, next));
router.delete('/:id', (req, res, next) => contactsController.deleteContact(req, res, next));

export default router;
