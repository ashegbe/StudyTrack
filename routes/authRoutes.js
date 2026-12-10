const router=require('express').Router(),c=require('../controllers/authController'),wrap=require('../middleware/asyncHandler'),auth=require('../middleware/authMiddleware');

router.post('/register',wrap(c.register));router.post('/login',wrap(c.login));router.get('/me',auth,c.me);router.post('/logout',auth,wrap(c.logout));module.exports=router;
