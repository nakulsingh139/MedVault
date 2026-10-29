import { Request, Response, NextFunction } from 'express';
import { contactsService } from '../services/contacts.service';
import { successResponse, createdResponse } from '../utils/apiResponse';

export class ContactsController {
  async getContacts(req: Request, res: Response, next: NextFunction) {
    try {
      const contacts = await contactsService.getContacts(req.user!.userId);
      successResponse(res, contacts, 'Contacts retrieved');
    } catch (error) {
      next(error);
    }
  }

  async createContact(req: Request, res: Response, next: NextFunction) {
    try {
      const contact = await contactsService.createContact(req.user!.userId, req.body);
      createdResponse(res, contact, 'Contact created');
    } catch (error) {
      next(error);
    }
  }

  async updateContact(req: Request, res: Response, next: NextFunction) {
    try {
      const contactId = parseInt(req.params.id);
      const contact = await contactsService.updateContact(req.user!.userId, contactId, req.body);
      successResponse(res, contact, 'Contact updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteContact(req: Request, res: Response, next: NextFunction) {
    try {
      const contactId = parseInt(req.params.id);
      await contactsService.deleteContact(req.user!.userId, contactId);
      successResponse(res, null, 'Contact deleted');
    } catch (error) {
      next(error);
    }
  }
}

export const contactsController = new ContactsController();
