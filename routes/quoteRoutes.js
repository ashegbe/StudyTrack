const router=require('express').Router();router.get('/',require('../middleware/asyncHandler')(require('../controllers/quoteController').get));module.exports=router;
