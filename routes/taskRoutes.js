const router=require('express').Router(),c=require('../controllers/taskController'),wrap=require('../middleware/asyncHandler'),auth=require('../middleware/authMiddleware');
router.use(auth);router.get('/',wrap(c.list));router.post('/',wrap(c.create));router.put('/:id',wrap(c.update));router.delete('/:id',wrap(c.remove));module.exports=router;
