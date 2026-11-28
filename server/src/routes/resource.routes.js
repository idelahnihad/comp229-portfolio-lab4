import { Router } from 'express';
import { resourceController } from '../controllers/resource.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

export function resourceRouter(Model, resource, rules) {
  const router = Router();
  const controller = resourceController(Model, resource);

  router.use(protect);
  router.route('/').get(controller.list).post(authorize('admin'), rules, validateRequest, controller.create);
  router
    .route('/:id')
    .get(controller.get)
    .put(authorize('admin'), rules, validateRequest, controller.update)
    .delete(authorize('admin'), controller.remove);

  return router;
}
