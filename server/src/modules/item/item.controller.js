const itemService = require('./item.service');
const { success, error } = require('../../utils/apiResponse');

const createItemController = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      buyPrice: req.body.buyPrice ? parseInt(req.body.buyPrice) : null,
      rentPrice: req.body.rentPrice ? parseInt(req.body.rentPrice) : null,
      quantity: req.body.quantity ? parseInt(req.body.quantity) : 1,
      campusLocation: parseInt(req.body.campusLocation),
    };
    const item = await itemService.createItem(
      req.user.id,
      data,
      req.files
    );
    return success(res, item, 'Item listed successfully', 201);
  } catch (err) {
    next(err);
  }
};

const getItemsController = async (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    const result = await itemService.getItems(req.query, userId);
    return success(res, result, 'Items fetched successfully');
  } catch (err) {
    next(err);
  }
};

const getItemByIdController = async (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    const item = await itemService.getItemById(req.params.id, userId);
    return success(res, item, 'Item fetched successfully');
  } catch (err) {
    next(err);
  }
};

const getUserItemsController = async (req, res, next) => {
  try {
    const items = await itemService.getUserItems(req.user.id);
    return success(res, items, 'Your listings fetched successfully');
  } catch (err) {
    next(err);
  }
};

const updateItemController = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      buyPrice: req.body.buyPrice ? parseInt(req.body.buyPrice) : undefined,
      rentPrice: req.body.rentPrice ? parseInt(req.body.rentPrice) : undefined,
      quantity: req.body.quantity ? parseInt(req.body.quantity) : undefined,
      campusLocation: req.body.campusLocation
        ? parseInt(req.body.campusLocation)
        : undefined,
    };
    const item = await itemService.updateItem(
      req.params.id,
      req.user.id,
      data
    );
    return success(res, item, 'Item updated successfully');
  } catch (err) {
    next(err);
  }
};

const deleteItemController = async (req, res, next) => {
  try {
    const result = await itemService.deleteItem(
      req.params.id,
      req.user.id,
      req.user.role
    );
    return success(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

const reportItemController = async (req, res, next) => {
  try {
    const result = await itemService.reportItem(
      req.params.id,
      req.user.id,
      req.body
    );
    return success(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

const getCategoriesController = async (req, res, next) => {
  try {
    const categories = await itemService.getCategories();
    return success(res, categories, 'Categories fetched successfully');
  } catch (err) {
    next(err);
  }
};

const searchAutocompleteController = async (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    const results = await itemService.searchAutocomplete(
      req.query.q,
      userId
    );
    return success(res, results, 'Search results');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createItemController,
  getItemsController,
  getItemByIdController,
  getUserItemsController,
  updateItemController,
  deleteItemController,
  reportItemController,
  getCategoriesController,
  searchAutocompleteController,
};