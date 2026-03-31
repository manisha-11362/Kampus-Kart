const router = require('express').Router();
const {
  createItemController,
  getItemsController,
  getItemByIdController,
  getUserItemsController,
  updateItemController,
  deleteItemController,
  reportItemController,
  getCategoriesController,
  searchAutocompleteController,
} = require('./item.controller');
const { authenticate, optionalAuth } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const upload = require('../../middleware/upload.middleware');
const {
  createItemSchema,
  updateItemSchema,
  reportItemSchema,
} = require('./item.schema');

router.get('/categories', getCategoriesController);
router.get('/search/autocomplete', searchAutocompleteController);
router.get('/', optionalAuth, getItemsController);
router.get('/my', authenticate, getUserItemsController);
router.get('/:id', optionalAuth, getItemByIdController);
router.post(
  '/',
  authenticate,
  upload.array('images', 5),
  createItemController
);
router.put(
  '/:id',
  authenticate,
  validate(updateItemSchema),
  updateItemController
);
router.delete('/:id', authenticate, deleteItemController);
router.post(
  '/:id/report',
  authenticate,
  validate(reportItemSchema),
  reportItemController
);

module.exports = router;